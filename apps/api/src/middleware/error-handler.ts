import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../lib/errors';
import { logger } from '../lib/logger';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      code: 'VALIDATION_ERROR',
      message: 'Invalid request',
      details: err.issues.map((i) => ({
        field: i.path.join('.') || '(root)',
        issue: i.message,
      })),
    });
  }

  if (err instanceof AppError) {
    return res.status(err.status).json({
      code: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  logger.error('http', 'Unhandled error', err);
  return res.status(500).json({
    code: 'INTERNAL_ERROR',
    message: 'Unexpected server error',
  });
}

export function notFoundHandler(_req: Request, res: Response) {
  return res.status(404).json({
    code: 'ROUTE_NOT_FOUND',
    message: 'API route not found',
  });
}
