import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../types';
import { sendError } from '../utils/response';

/**
 * Factory: returns middleware that only permits requests from users whose role
 * is in the given `allowedRoles` list. Must be used AFTER `authenticate`.
 */
export const requireRole = (...allowedRoles: UserRole[]) =>
  (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 'Authentication required', 'UNAUTHORIZED', 401);
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      sendError(
        res,
        `Role '${req.user.role}' is not permitted to perform this action`,
        'FORBIDDEN',
        403,
      );
      return;
    }

    next();
  };
