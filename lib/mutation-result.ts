export const MUTATION_ERROR_CODES = [
  "not_configured",
  "unauthenticated",
  "invalid_input",
  "forbidden",
  "internal",
] as const;

export type MutationErrorCode = (typeof MUTATION_ERROR_CODES)[number];

export type MutationResult<TData = void> =
  | { ok: true; data: TData }
  | { ok: false; error: MutationErrorCode };

export function mutationSuccess<TData>(data: TData): MutationResult<TData> {
  return { ok: true, data };
}

export function mutationError<TData = never>(
  code: MutationErrorCode
): MutationResult<TData> {
  return { ok: false, error: code };
}
