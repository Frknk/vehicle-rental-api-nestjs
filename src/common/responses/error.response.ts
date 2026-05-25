export interface ErrorResponse {
  status: number;
  message: string;
  data: null;
  error: {
    details: any;
  };
}

export function createErrorResponse(
  details: any,
  message = 'Ocurrió un error',
  status = 400,
): ErrorResponse {
  return {
    status,
    message,
    data: null,
    error: {
      details,
    },
  };
}
