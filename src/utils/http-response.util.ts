import type { Response } from 'express';
import type { HttpStatus } from './http-status';

export type ApiResponse<T> = {
  success: true;
  statusCode: number;
  data: T;
  message?: string;
};

export type ApiErrorResponse = {
  success: false;
  statusCode: number;
  message: string;
  errors?: Record<string, string[]>;
};


function success<T>({
  res,
  data,
  statusCode,
  message,
}: {
  res: Response;
  data: T;
  statusCode: HttpStatus;
  message?: string;
}): void {
  const body: ApiResponse<T> = { success: true, statusCode, message, data };
  res.status(statusCode).json(body);
}

function error({
  res,
  statusCode,
  message,
  errors,
}: {
  res: Response;
  statusCode: HttpStatus;
  message: string;
  errors?: Record<string, string[]>;
}): void {
  const body: ApiErrorResponse = {
    success: false,
    statusCode,
    message,
    ...(errors ? { errors } : {}),
  };

  res.status(statusCode).json(body);
}
export const httpResponseUtil = {
  success,
  error,
};