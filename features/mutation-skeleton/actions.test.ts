import { exampleMutation } from "@/features/mutation-skeleton/actions";

const FIREBASE_ENV_KEYS = [
  "FIREBASE_PROJECT_ID",
  "FIREBASE_CLIENT_EMAIL",
  "FIREBASE_PRIVATE_KEY",
];

describe("disabled mutation Server Action", () => {
  const original = { ...process.env };

  afterEach(() => {
    process.env = { ...original };
  });

  it("returns not_configured without Firebase env or side effects", async () => {
    for (const key of FIREBASE_ENV_KEYS) delete process.env[key];
    await expect(exampleMutation()).resolves.toEqual({
      ok: false,
      error: "not_configured",
    });
  });
});
