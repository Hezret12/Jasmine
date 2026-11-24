/**
 * What every Server Action returns. Errors travel as data because a message thrown
 * from a Server Action is replaced by a generic one in production.
 */
export type ActionErrorCode = "not_found" | "slug_taken" | "forbidden" | "invalid" | "in_use";

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string; code?: ActionErrorCode };

/** Thrown on the client by `unwrap` with the server's message (already in the admin's language). */
export class ActionFailure extends Error {
  constructor(
    message: string,
    readonly code?: ActionErrorCode,
  ) {
    super(message);
  }
}

/** Turns an action result into its data, or throws an `ActionFailure`. */
export async function unwrap<T>(result: Promise<ActionResult<T>> | ActionResult<T>): Promise<T> {
  const value = await result;
  if (value.ok) return value.data;
  throw new ActionFailure(value.error, value.code);
}

export const isNotFound = (error: unknown) => error instanceof ActionFailure && error.code === "not_found";
export const isSlugTaken = (error: unknown) => error instanceof ActionFailure && error.code === "slug_taken";
