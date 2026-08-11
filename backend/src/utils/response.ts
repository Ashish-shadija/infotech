import { Response } from 'express';

// ── Success Responses ─────────────────────────────────────────────────────────

/** Single object response: { "data": {...} } */
export const sendSuccess = <T>(res: Response, data: T, statusCode = 200): void => {
  res.status(statusCode).json({ data });
};

/** Paginated list response: { "data": [...], "meta": { page, pageSize, total } } */
export const sendPaginated = <T>(
  res: Response,
  data: T[],
  meta: { page: number; pageSize: number; total: number },
  statusCode = 200,
): void => {
  res.status(statusCode).json({ data, meta });
};

// ── Error Responses ───────────────────────────────────────────────────────────

/** Standard error response: { "error": { "message": string, "code": string } } */
export const sendError = (
  res: Response,
  message: string,
  code: string,
  statusCode = 500,
): void => {
  res.status(statusCode).json({ error: { message, code } });
};
