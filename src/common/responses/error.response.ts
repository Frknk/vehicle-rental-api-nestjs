export interface ErrorResponse {
  status: number;
  message: string;
  data: null;
  error: {
    details: any;
    fields?: Record<string, string> | null;
  };
}

export function createErrorResponse(
  details: any,
  message = 'Ocurrió un error',
  status = 400,
  fields?: Record<string, string> | null,
): ErrorResponse {
  return {
    status,
    message,
    data: null,
    error: {
      details: details as unknown,
      ...(fields ? { fields } : {}),
    },
  };
}
