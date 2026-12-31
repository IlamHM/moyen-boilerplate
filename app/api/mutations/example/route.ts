import { mutationError } from "@/lib/mutation-result";

export const runtime = "nodejs";

/** Disabled: intentionally performs no auth, writes, or cache revalidation. */
export async function POST(): Promise<Response> {
  return Response.json(mutationError("not_configured"), { status: 503 });
}
