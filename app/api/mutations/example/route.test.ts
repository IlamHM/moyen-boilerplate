import { POST, runtime } from "@/app/api/mutations/example/route";

describe("disabled mutation Route Handler", () => {
  const original = { ...process.env };

  afterEach(() => {
    process.env = { ...original };
  });

  it("uses Node and always responds 503 with not_configured without Firebase env", async () => {
    delete process.env.FIREBASE_PROJECT_ID;
    delete process.env.FIREBASE_CLIENT_EMAIL;
    delete process.env.FIREBASE_PRIVATE_KEY;

    expect(runtime).toBe("nodejs");
    const first = await POST();
    const second = await POST();
    expect(first.status).toBe(503);
    await expect(first.json()).resolves.toEqual({
      ok: false,
      error: "not_configured",
    });
    expect(second.status).toBe(503);
    await expect(second.json()).resolves.toEqual({
      ok: false,
      error: "not_configured",
    });
  });
});
