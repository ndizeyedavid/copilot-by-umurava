export interface ApiError {
  response?: {
    status?: number;
    data?: {
      message?: string;
    };
  };
}

export function getApiErrorMessage(err: unknown): string | null {
  if (err && typeof err === "object") {
    const e = err as ApiError;
    return e.response?.data?.message ?? null;
  }
  return null;
}
