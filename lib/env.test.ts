import {
  getPublicEnv,
  getServerEnv,
  _resetEnvCacheForTests,
  type PublicEnv,
  type ServerEnv,
} from "@/lib/env"

// Valid fixtures — private key uses the .env-style \n-escaped form.
const validPublicEnv: Record<string, string> = {
  NEXT_PUBLIC_FIREBASE_API_KEY: "test-api-key",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "test-app.firebaseapp.com",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "test-project",
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: "test-project.appspot.com",
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: "1234567890",
  NEXT_PUBLIC_FIREBASE_APP_ID: "1:1234567890:web:abcdef",
}

const validServerEnv: Record<string, string> = {
  FIREBASE_PROJECT_ID: "test-project",
  FIREBASE_CLIENT_EMAIL: "firebase-adminsdk@test-project.iam.gserviceaccount.com",
  FIREBASE_PRIVATE_KEY:
    "-----BEGIN PRIVATE KEY-----\\nfake-key-body\\n-----END PRIVATE KEY-----\\n",
}

describe("lib/env — public env (Firebase client config)", () => {
  beforeEach(() => _resetEnvCacheForTests())

  it("happy path: returns validated public config from process.env", () => {
    const backup = { ...process.env }
    try {
      Object.assign(process.env, validPublicEnv)
      expect(getPublicEnv()).toEqual(validPublicEnv)
    } finally {
      process.env = backup
    }
  })

  it("missing var: throws an aggregated error naming the missing var", () => {
    const env = { ...validPublicEnv }
    delete env.NEXT_PUBLIC_FIREBASE_API_KEY
    expect(() => parseEnvForTest(env, "public")).toThrow(
      /Firebase client \(public\) environment validation failed:[\s\S]*NEXT_PUBLIC_FIREBASE_API_KEY/
    )
  })

  it("aggregates multiple missing vars into one error", () => {
    expect(() => parseEnvForTest({}, "public")).toThrow(/NEXT_PUBLIC_FIREBASE_APP_ID/)
  })
})

describe("lib/env — server env (Firebase Admin, server-only)", () => {
  beforeEach(() => _resetEnvCacheForTests())

  it("happy path: unescapes the \\n-escaped private key", () => {
    const backup = { ...process.env }
    try {
      Object.assign(process.env, validServerEnv)
      const env = getServerEnv()
      expect(env.FIREBASE_PRIVATE_KEY).toContain("\n")
      expect(env.FIREBASE_PRIVATE_KEY).not.toContain("\\n")
    } finally {
      process.env = backup
    }
  })

  it("missing var: throws naming the missing server var", () => {
    const env = { ...validServerEnv }
    delete env.FIREBASE_PROJECT_ID
    expect(() => parseEnvForTest(env, "server")).toThrow(/FIREBASE_PROJECT_ID/)
  })

  it("malformed private key (no newlines) is rejected", () => {
    const env = { ...validServerEnv, FIREBASE_PRIVATE_KEY: "-----BEGIN PRIVATE KEY-----abc" }
    expect(() => parseEnvForTest(env, "server")).toThrow(
      /FIREBASE_PRIVATE_KEY must contain newlines/
    )
  })

  it("malformed client email is rejected", () => {
    const env = { ...validServerEnv, FIREBASE_CLIENT_EMAIL: "not-an-email" }
    expect(() => parseEnvForTest(env, "server")).toThrow(/FIREBASE_CLIENT_EMAIL/)
  })
})

describe("lib/env — server schema does not leak", () => {
  it("PublicEnv type contains only NEXT_PUBLIC_* keys", () => {
    const env: PublicEnv = parseEnvForTest(validPublicEnv, "public")
    const keys = Object.keys(env)
    expect(keys.every((k) => k.startsWith("NEXT_PUBLIC_FIREBASE_"))).toBe(true)
    expect(keys).toHaveLength(6)
  })

  it("public parse ignores server-only vars present in the source", () => {
    const env: PublicEnv = parseEnvForTest({ ...validPublicEnv, ...validServerEnv }, "public")
    expect(env).not.toHaveProperty("FIREBASE_PRIVATE_KEY")
  })

  it("public and server schemas validate disjoint var sets", () => {
    const serverEnv: ServerEnv = parseEnvForTest(validServerEnv, "server")
    expect(Object.keys(serverEnv).every((k) => !k.startsWith("NEXT_PUBLIC_"))).toBe(true)
  })
})

/** Typed helper so tests can parse an explicit source instead of process.env. */
function parseEnvForTest(source: Record<string, string>, kind: "public"): PublicEnv
function parseEnvForTest(source: Record<string, string>, kind: "server"): ServerEnv
function parseEnvForTest(source: Record<string, string>, kind: "public" | "server") {
  // Reuse the real schemas via the singleton getters: point process.env at the
  // fixture so the production code path (schema + error formatting) is exercised.
  const backup = { ...process.env }
  try {
    for (const key of Object.keys(process.env)) {
      if (key.startsWith("NEXT_PUBLIC_FIREBASE_") || key.startsWith("FIREBASE_")) {
        delete process.env[key]
      }
    }
    Object.assign(process.env, source)
    return kind === "public" ? getPublicEnv() : getServerEnv()
  } finally {
    process.env = backup
  }
}
