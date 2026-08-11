import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';

export const notFound = (_req: Request, res: Response, _next: NextFunction): void => {
  sendError(res, `Route ${_req.method} ${_req.originalUrl} not found`, 'NOT_FOUND', 404);
};
