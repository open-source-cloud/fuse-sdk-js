export interface FieldProblem {
  field: string;
  message: string;
}

/** The engine answered with an error. */
export class FuseApiError extends Error {
  override readonly name = 'FuseApiError';

  constructor(
    readonly status: number,
    /** Such as `BAD_REQUEST` or `LEASE_LOST`. Empty when the answer had none. */
    readonly code: string,
    message: string,
    readonly fields: readonly string[] = [],
    /** What is wrong with each field of an input that does not fit the workflow. */
    readonly problems: readonly FieldProblem[] = [],
  ) {
    super(message);
  }
}

/** The engine could not be reached, or did not answer in time. */
export class FuseConnectionError extends Error {
  override readonly name = 'FuseConnectionError';
}

/** A workflow that somebody waited for failed or was cancelled. */
export class WorkflowFailedError extends Error {
  override readonly name = 'WorkflowFailedError';

  constructor(
    readonly workflowId: string,
    readonly status: 'error' | 'cancelled',
    message: string,
  ) {
    super(message);
  }
}

/** Whether the same request may work later. */
export function isTemporary(error: unknown): boolean {
  if (error instanceof FuseConnectionError) return true;
  return (
    error instanceof FuseApiError && (error.status >= 500 || error.status === 429 || error.status === 408)
  );
}
