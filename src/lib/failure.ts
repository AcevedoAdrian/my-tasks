/** An action that failed and can be tried again. */
export interface Failure {
  message: string;
  detail: string;
  retry: () => void;
}

export function errorDetail(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function toFailure(message: string, error: unknown, retry: () => void): Failure {
  return { message, detail: errorDetail(error), retry };
}
