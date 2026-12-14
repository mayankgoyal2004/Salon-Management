import type { NextFunction, Request, Response } from 'express';
import { logger } from '../lib/logger';

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const started = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - started;
    const line = `${req.method} ${req.originalUrl} → ${res.statusCode} (${ms}ms)`;
    if (res.statusCode >= 500) {
      logger.error('http', line);
    } else if (res.statusCode >= 400) {
      logger.warn('http', line);
    } else {
      logger.info('http', line);
    }
  });
  next();
}
