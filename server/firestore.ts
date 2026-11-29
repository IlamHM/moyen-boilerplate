import "server-only";

import { getFirestore, type Transaction } from "firebase-admin/firestore";

import { firebaseAdminApp } from "@/lib/firebase.admin";

/** Run all reads/writes in work through the shared Admin app's transaction. */
export async function runFirestoreTransaction<TData>(
  work: (transaction: Transaction) => Promise<TData>
): Promise<TData> {
  return getFirestore(firebaseAdminApp).runTransaction(work);
}
