
import { HTTP_STATUS, type HttpStatus } from './http-status';

export class AppError extends Error {
  constructor(public statusCode: HttpStatus, message: string) {
    super(message);
    this.name = 'AppError';
  }
}