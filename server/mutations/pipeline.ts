import type { ZodType } from "zod";

import {
  mutationError,
  mutationSuccess,
  type MutationResult,
} from "@/lib/mutation-result";
import { runFirestoreTransaction } from "@/server/firestore";

export type MutationStage =
  | "authenticate"
  | "validate"
  | "authorize"
  | "transaction"
  | "revalidate";

const SAFE_ERROR_NAMES = new Set([
  "Error",
  "EvalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError",
  "AggregateError",
  "FirebaseError",
  "FirebaseFirestoreError",
  "ZodError",
  "AbortError",
  "TimeoutError",
  "NetworkError",
]);

function safeErrorName(error: unknown): string {
  try {
    if (
      (typeof error === "object" && error !== null) ||
      typeof error === "function"
    ) {
      const name: unknown = Reflect.get(error, "name");
      if (typeof name === "string" && SAFE_ERROR_NAMES.has(name)) return name;
    }
  } catch {
    return "UnknownError";
  }
  return "UnknownError";
}

export interface MutationPipelineOptions<TPrincipal, TInput, TData> {
  operation: string;
  schema: ZodType<TInput>;
  input: unknown;
  authenticate: () => Promise<TPrincipal | null | undefined>;
  authorize: (principal: TPrincipal, input: TInput) => Promise<boolean>;
  mutate: (
    principal: TPrincipal,
    input: TInput,
    transaction: Parameters<Parameters<typeof runFirestoreTransaction>[0]>[0]
  ) => Promise<TData>;
  revalidate: () => void | Promise<void>;
  logger?: (entry: {
    operation: string;
    stage: MutationStage;
    errorName: string;
  }) => void;
}

const defaultLogger: NonNullable<MutationPipelineOptions<unknown, unknown, unknown>["logger"]> =
  (entry) => console.error(entry);

/**
 * Ordered mutation boundary. Each failure short-circuits every later stage;
 * revalidation runs only after the transaction promise resolves (committed).
 * Logs contain static operation/stage metadata and a safe error name only;
 * never error messages, stacks, causes, raw values, inputs, or credentials.
 */
export async function executeMutation<TPrincipal, TInput, TData = void>({
  operation,
  schema,
  input,
  authenticate,
  authorize,
  mutate,
  revalidate,
  logger = defaultLogger,
}: MutationPipelineOptions<TPrincipal, TInput, TData>): Promise<MutationResult<TData>> {
  let principal: TPrincipal | null | undefined;
  try {
    principal = await authenticate();
  } catch (error) {
    logger({ operation, stage: "authenticate", errorName: safeErrorName(error) });
    return mutationError("internal");
  }
  if (principal == null) return mutationError("unauthenticated");

  let parsedInput: TInput;
  try {
    const parsed = schema.safeParse(input);
    if (!parsed.success) return mutationError("invalid_input");
    parsedInput = parsed.data;
  } catch (error) {
    logger({ operation, stage: "validate", errorName: safeErrorName(error) });
    return mutationError("internal");
  }

  try {
    if (!(await authorize(principal, parsedInput))) {
      return mutationError("forbidden");
    }
  } catch (error) {
    logger({ operation, stage: "authorize", errorName: safeErrorName(error) });
    return mutationError("internal");
  }

  let data: TData;
  try {
    data = await runFirestoreTransaction((transaction) =>
      mutate(principal, parsedInput, transaction)
    );
  } catch (error) {
    logger({ operation, stage: "transaction", errorName: safeErrorName(error) });
    return mutationError("internal");
  }

  try {
    await revalidate();
  } catch (error) {
    logger({ operation, stage: "revalidate", errorName: safeErrorName(error) });
    return mutationError("internal");
  }

  return mutationSuccess(data);
}
