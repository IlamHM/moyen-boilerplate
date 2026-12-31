import { getFirestore } from "firebase-admin/firestore";

import { firebaseAdminApp } from "@/lib/firebase.admin";
import { runFirestoreTransaction } from "@/server/firestore";

vi.mock("firebase-admin/firestore", () => ({ getFirestore: vi.fn() }));
vi.mock("@/lib/firebase.admin", () => ({
  firebaseAdminApp: { name: "shared-admin-app" },
}));

describe("runFirestoreTransaction", () => {
  it("uses the shared Admin app and delegates work to runTransaction", async () => {
    const work = vi.fn(async () => "committed");
    const runTransaction = vi.fn(async (callback) => callback("transaction"));
    vi.mocked(getFirestore).mockReturnValue({ runTransaction } as never);

    await expect(runFirestoreTransaction(work)).resolves.toBe("committed");
    expect(getFirestore).toHaveBeenCalledWith(firebaseAdminApp);
    expect(runTransaction).toHaveBeenCalledWith(work);
    expect(work).toHaveBeenCalledWith("transaction");
  });
});
