export interface SuccessResponse<T> {
  status: number;
  message: string;
  data: T;
  error: null;
}

export function createSuccessResponse<T>(
  data: T,
  message = 'Operación exitosa',
  status = 200,
): SuccessResponse<T> {
  return {
    status,
    message,
    data,
    error: null,
  };
}
