import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  // Zod validation errors — return field-level error map
  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string> = {};
    const issues = err.issues || (err as unknown as { errors: typeof err.issues }).errors || [];
    for (const e of issues) {
      const field = e.path.join('.') || 'root';
      fieldErrors[field] = e.message;
    }
    res.status(400).json({
      error: {
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        fields: fieldErrors,
      },
    });
    return;
  }

  // Application-level errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: { message: err.message, code: err.code },
    });
    return;
  }

  // Unknown errors
  logger.error('Unhandled error:', err);
  res.status(500).json({
    error: { message: 'An unexpected error occurred', code: 'INTERNAL_ERROR' },
  });
};
