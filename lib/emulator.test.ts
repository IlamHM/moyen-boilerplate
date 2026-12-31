import {
  getAuthEmulatorTarget,
  getFirestoreEmulatorTarget,
  parseHostPort,
  runOnce,
  _resetEmulatorOnceForTests,
} from "@/lib/emulator";

// LIMITATION (TASK-0021): the actual `connectFirestoreEmulator` wiring in
// `lib/firebase.client.ts` is NOT unit-tested — importing the real firebase
// client SDK in jsdom is too heavy for the value, and double-connect throws
// are already prevented by the `runOnce` guard tested below. The emulator
// boot itself is verified with `firebase emulators:exec` (see CHG-0029).

describe("lib/emulator — parseHostPort", () => {
  it("parses a valid host:port value", () => {
    expect(parseHostPort("127.0.0.1:8080")).toEqual({
      host: "127.0.0.1",
      port: 8080,
    });
  })

  it("parses localhost with a non-default port", () => {
    expect(parseHostPort("localhost:9099")).toEqual({
      host: "localhost",
      port: 9099,
    });
  })

  it("returns null when unset or empty", () => {
    expect(parseHostPort(undefined)).toBeNull();
    expect(parseHostPort("")).toBeNull();
  })

  it("throws on a missing port", () => {
    expect(() => parseHostPort("localhost")).toThrow(/host:port/);
  })

  it("throws on a non-numeric or out-of-range port", () => {
    expect(() => parseHostPort("localhost:abc")).toThrow(/Invalid emulator port/);
    expect(() => parseHostPort("localhost:0")).toThrow(/Invalid emulator port/);
    expect(() => parseHostPort("localhost:70000")).toThrow(/Invalid emulator port/);
  })
})

describe("lib/emulator — env-guarded targets", () => {
  const ORIGINAL = { ...process.env }

  afterEach(() => {
    vi.unstubAllEnvs()
    process.env = { ...ORIGINAL }
  })

  it("returns null when FIRESTORE_EMULATOR_HOST is unset (production default)", () => {
    delete process.env.FIRESTORE_EMULATOR_HOST
    expect(getFirestoreEmulatorTarget()).toBeNull()
  })

  it("parses FIRESTORE_EMULATOR_HOST when set", () => {
    process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"
    expect(getFirestoreEmulatorTarget()).toEqual({ host: "127.0.0.1", port: 8080 })
  })

  it("returns null when FIREBASE_AUTH_EMULATOR_HOST is unset", () => {
    delete process.env.FIREBASE_AUTH_EMULATOR_HOST
    expect(getAuthEmulatorTarget()).toBeNull()
  })

  it("parses FIREBASE_AUTH_EMULATOR_HOST when set", () => {
    process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099"
    expect(getAuthEmulatorTarget()).toEqual({ host: "127.0.0.1", port: 9099 })
  })

  it("ignores FIRESTORE_EMULATOR_HOST in production even when set", () => {
    vi.stubEnv("NODE_ENV", "production")
    vi.stubEnv("FIRESTORE_EMULATOR_HOST", "127.0.0.1:8080")
    expect(getFirestoreEmulatorTarget()).toBeNull()
  })

  it("ignores FIREBASE_AUTH_EMULATOR_HOST in production even when set", () => {
    vi.stubEnv("NODE_ENV", "production")
    vi.stubEnv("FIREBASE_AUTH_EMULATOR_HOST", "127.0.0.1:9099")
    expect(getAuthEmulatorTarget()).toBeNull()
  })
})

describe("lib/emulator — runOnce (HMR-safe guard)", () => {
  beforeEach(() => _resetEmulatorOnceForTests())

  it("runs the function exactly once per key", () => {
    const fn = vi.fn()
    expect(runOnce("firestore", fn)).toBe(true)
    expect(runOnce("firestore", fn)).toBe(false)
    expect(runOnce("firestore", fn)).toBe(false)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it("tracks keys independently", () => {
    const fn = vi.fn()
    expect(runOnce("firestore", fn)).toBe(true)
    expect(runOnce("auth", fn)).toBe(true)
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it("re-runs after the test-only reset", () => {
    const fn = vi.fn()
    runOnce("firestore", fn)
    _resetEmulatorOnceForTests()
    expect(runOnce("firestore", fn)).toBe(true)
    expect(fn).toHaveBeenCalledTimes(2)
  })
})
