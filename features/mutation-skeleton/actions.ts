"use server";

import { mutationError, type MutationResult } from "@/lib/mutation-result";

/** Disabled until a project supplies auth, a schema, authorization, and writes. */
export async function exampleMutation(): Promise<MutationResult> {
  return mutationError("not_configured");
}
