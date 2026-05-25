export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginationResponse<T> {
  status: number;
  message: string;
  data: T[];
  meta: PaginationMeta;
  error: null;
}

export function createPaginationResponse<T>(
  data: T[],
  metaInput: { page: number; limit: number; total: number },
  message = 'Elementos obtenidos correctamente',
  status = 200,
): PaginationResponse<T> {
  const { page, limit, total } = metaInput;
  const totalPages = Math.ceil(total / limit) || 0;
  
  return {
    status,
    message,
    data,
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
    error: null,
  };
}
