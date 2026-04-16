import { Prisma } from '@prisma/client';
import multer from 'multer';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const createValidationError = (error: ZodError) =>
  new AppError(422, 'VALIDATION_ERROR', 'Validation failed', {
    fields: error.flatten().fieldErrors
  });

export const normalizeError = (error: unknown): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof ZodError) {
    return createValidationError(error);
  }

  if (error instanceof multer.MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'Photo must be 5 MB or smaller'
        : error.message || 'Invalid photo upload';

    return new AppError(400, 'UPLOAD_ERROR', message);
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return new AppError(409, 'DUPLICATE_RECORD', 'A record with that value already exists');
  }

  return new AppError(500, 'INTERNAL_SERVER_ERROR', 'Something went wrong');
};
