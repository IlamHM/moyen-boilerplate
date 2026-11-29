import { z } from "zod";

import {
  executeMutation,
  type MutationPipelineOptions,
  type MutationStage,
} from "@/server/mutations/pipeline";
import { runFirestoreTransaction } from "@/server/firestore";

vi.mock("@/server/firestore", () => ({
  runFirestoreTransaction: vi.fn(),
}));

const runTransactionMock = vi.mocked(runFirestoreTransaction);
const principal = { uid: "verified-user" };
const transaction = { id: "transaction" };

type TestPipelineOptions = MutationPipelineOptions<
  typeof principal,
  { count: number },
  { saved: boolean }
>;

type AuthorizeMock = ReturnType<
  typeof vi.fn<TestPipelineOptions["authorize"]>
>;
type MutateMock = ReturnType<typeof vi.fn<TestPipelineOptions["mutate"]>>;
type RevalidateMock = ReturnType<typeof vi.fn<TestPipelineOptions["revalidate"]>>;

interface HarnessOptions {
  authenticate?: () => Promise<typeof principal | null | undefined>;
  authorize?: AuthorizeMock;
  mutate?: MutateMock;
  revalidate?: RevalidateMock;
  input?: unknown;
  schema?: z.ZodType<{ count: number }>;
}

function harness(options: HarnessOptions = {}) {
  const calls: string[] = [];
  const authenticate = vi.fn(options.authenticate ?? (async () => principal));
  const authorize: AuthorizeMock = vi.fn(async () => {
    calls.push("authorize");
    return true;
  });
  const mutate: MutateMock = vi.fn(async () => {
    calls.push("mutate");
    return { saved: true };
  });
  const revalidate: RevalidateMock = vi.fn(() => {
    calls.push("revalidate");
  });
  const logger = vi.fn();

  runTransactionMock.mockImplementation(async (work) => {
    calls.push("transaction");
    return work(transaction as never);
  });

  return {
    calls,
    authenticate,
    authorize: options.authorize ?? authorize,
    mutate: options.mutate ?? mutate,
    revalidate: options.revalidate ?? revalidate,
    logger,
    options: {
      operation: "items.update",
      schema: options.schema ?? z.object({ count: z.number() }),
      input: options.input ?? { count: 1 },
      authenticate,
      authorize: options.authorize ?? authorize,
      mutate: options.mutate ?? mutate,
      revalidate: options.revalidate ?? revalidate,
      logger,
    },
  };
}

describe("executeMutation", () => {
  beforeEach(() => {
    runTransactionMock.mockReset();
  });

  it("runs every stage in order and returns committed data", async () => {
    const h = harness();
    await expect(executeMutation(h.options)).resolves.toEqual({
      ok: true,
      data: { saved: true },
    });
    expect(h.calls).toEqual([
      "authorize",
      "transaction",
      "mutate",
      "revalidate",
    ]);
  });

  it.each([null, undefined])(
    "short-circuits all later stages for %s authentication",
    async (value) => {
      const h = harness({ authenticate: async () => value });
      await expect(executeMutation(h.options)).resolves.toEqual({
        ok: false,
        error: "unauthenticated",
      });
      expect(h.authorize).not.toHaveBeenCalled();
      expect(runTransactionMock).not.toHaveBeenCalled();
      expect(h.revalidate).not.toHaveBeenCalled();
    }
  );

  it("short-circuits validation failures before authorization", async () => {
    const h = harness({ input: { count: "not-a-number" } });
    await expect(executeMutation(h.options)).resolves.toEqual({
      ok: false,
      error: "invalid_input",
    });
    expect(h.authorize).not.toHaveBeenCalled();
    expect(runTransactionMock).not.toHaveBeenCalled();
    expect(h.revalidate).not.toHaveBeenCalled();
  });

  it("short-circuits a forbidden principal before the transaction", async () => {
    const h = harness({ authorize: vi.fn(async () => false) });
    await expect(executeMutation(h.options)).resolves.toEqual({
      ok: false,
      error: "forbidden",
    });
    expect(runTransactionMock).not.toHaveBeenCalled();
    expect(h.mutate).not.toHaveBeenCalled();
    expect(h.revalidate).not.toHaveBeenCalled();
  });

  it("passes Zod-transformed input to both authorization and mutation", async () => {
    const schema = z.object({
      count: z.string().transform((value) => Number(value)),
    });
    const h = harness({ schema, input: { count: "42" } });
    await executeMutation(h.options);
    expect(h.authorize).toHaveBeenCalledWith(principal, { count: 42 });
    expect(h.mutate).toHaveBeenCalledWith(
      principal,
      { count: 42 },
      transaction
    );
  });

  it("revalidates only after a delayed commit resolves", async () => {
    let commit!: () => void;
    const h = harness();
    runTransactionMock.mockImplementation(
      () =>
        new Promise((resolve) => {
          commit = () => resolve({ saved: true });
        })
    );
    const pending = executeMutation(h.options);
    await vi.waitFor(() => expect(commit).toBeTypeOf("function"));
    expect(h.revalidate).not.toHaveBeenCalled();
    commit();
    await expect(pending).resolves.toEqual({
      ok: true,
      data: { saved: true },
    });
    expect(h.revalidate).toHaveBeenCalledTimes(1);
  });

  it("returns internal on transaction failure without revalidation or raw input logs", async () => {
    const secretInput = { count: 1, token: "do-not-log-this-token" };
    const error = new Error("commit failed for do-not-log-this-token");
    const h = harness({ input: secretInput });
    runTransactionMock.mockRejectedValue(error);
    await expect(executeMutation(h.options)).resolves.toEqual({
      ok: false,
      error: "internal",
    });
    expect(h.revalidate).not.toHaveBeenCalled();
    expect(h.logger).toHaveBeenCalledWith({
      operation: "items.update",
      stage: "transaction",
      errorName: "Error",
    });
    expect(h.logger).toHaveBeenCalledTimes(1);
    const logEntry = h.logger.mock.calls[0][0];
    expect(Object.keys(logEntry)).toEqual([
      "operation",
      "stage",
      "errorName",
    ]);
    expect(JSON.stringify(logEntry)).not.toContain("do-not-log-this-token");
    expect(JSON.stringify(logEntry)).not.toContain(error.message);
    expect(logEntry).not.toHaveProperty("input");
    expect(logEntry).not.toHaveProperty("principal");
  });

  it.each<{
    stage: Exclude<MutationStage, "validate">;
    setup: (h: ReturnType<typeof harness>) => void;
    later: (h: ReturnType<typeof harness>) => void;
  }>([
    {
      stage: "authenticate",
      setup: ({ options }) => options.authenticate.mockRejectedValue(new Error("auth")),
      later: ({ authorize }) => expect(authorize).not.toHaveBeenCalled(),
    },
    {
      stage: "authorize",
      setup: ({ options }) => options.authorize.mockRejectedValue(new Error("authz")),
      later: () => expect(runTransactionMock).not.toHaveBeenCalled(),
    },
    {
      stage: "revalidate",
      setup: ({ options }) => options.revalidate.mockRejectedValue(new Error("cache")),
      later: (h) => expect(h.mutate).toHaveBeenCalledTimes(1),
    },
  ])("logs static stage metadata and returns internal for $stage exceptions", async ({ stage, setup, later }) => {
    const h = harness();
    setup(h);
    await expect(executeMutation(h.options)).resolves.toEqual({
      ok: false,
      error: "internal",
    });
    expect(h.logger).toHaveBeenCalledWith({
      operation: "items.update",
      stage,
      errorName: "Error",
    });
    later(h);
  });

  it("contains schema exceptions and does not authorize", async () => {
    const schema = {
      safeParse: vi.fn(() => {
        throw new Error("schema failure");
      }),
    } as unknown as z.ZodType<{ count: number }>;
    const h = harness({ schema });
    await expect(executeMutation(h.options)).resolves.toEqual({
      ok: false,
      error: "internal",
    });
    expect(h.logger).toHaveBeenCalledWith({
      operation: "items.update",
      stage: "validate",
      errorName: "Error",
    });
    expect(h.authorize).not.toHaveBeenCalled();
    expect(runTransactionMock).not.toHaveBeenCalled();
  });

  it.each([
    "secret-thrown-string",
    Symbol("secret-symbol-description"),
    { name: "secret-custom-error-name", message: "secret-message" },
    { name: new String("secret-boxed-name") },
  ])("does not log content from unusual thrown value %s", async (thrown) => {
    const h = harness({
      authenticate: async () => {
        throw thrown;
      },
    });
    await expect(executeMutation(h.options)).resolves.toEqual({
      ok: false,
      error: "internal",
    });
    expect(h.logger).toHaveBeenCalledWith({
      operation: "items.update",
      stage: "authenticate",
      errorName: "UnknownError",
    });
    expect(JSON.stringify(h.logger.mock.calls)).not.toContain("secret-");
  });

  it("uses a safe fallback when the thrown error name getter throws a secret", async () => {
    const thrown = {
      get name(): string {
        throw new Error("secret-getter-error");
      },
    };
    const h = harness({
      authenticate: async () => {
        throw thrown;
      },
    });
    await expect(executeMutation(h.options)).resolves.toEqual({
      ok: false,
      error: "internal",
    });
    expect(h.logger).toHaveBeenCalledWith({
      operation: "items.update",
      stage: "authenticate",
      errorName: "UnknownError",
    });
    expect(JSON.stringify(h.logger.mock.calls)).not.toContain("secret-");
  });

  it("does not leak proxy content when reading an error name fails", async () => {
    const thrown = new Proxy(
      {},
      {
        get() {
          throw new Error("secret-proxy-error");
        },
      }
    );
    const h = harness({
      authenticate: async () => {
        throw thrown;
      },
    });
    await executeMutation(h.options);
    expect(h.logger).toHaveBeenCalledWith({
      operation: "items.update",
      stage: "authenticate",
      errorName: "UnknownError",
    });
    expect(JSON.stringify(h.logger.mock.calls)).not.toContain("secret-");
  });
});
