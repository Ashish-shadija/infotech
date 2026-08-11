import { Request, Response } from 'express';
import { healthService } from '../services/health.service';
import { sendSuccess } from '../utils/response';

export const getHealth = async (_req: Request, res: Response): Promise<void> => {
  const status = await healthService.check();
  sendSuccess(res, status);
};
