import { Request, Response, NextFunction } from 'express';
import { challanService } from '../services/challan.service';
import {
  createChallanSchema,
  updateChallanSchema,
  listChallansSchema,
} from '../validators/challan.validator';
import { sendSuccess, sendPaginated } from '../utils/response';

// POST /api/v1/challans
export const createChallan = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = createChallanSchema.parse(req.body);
    const challan = await challanService.createChallan(data, req.user!.sub);
    sendSuccess(res, challan, 201);
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/challans
export const listChallans = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const params = listChallansSchema.parse(req.query);
    const { data, total } = await challanService.listChallans(params);
    sendPaginated(res, data, { page: params.page, pageSize: params.pageSize, total });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/challans/:id
export const getChallan = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const challanId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const challan = await challanService.getChallan(challanId);
    sendSuccess(res, challan);
  } catch (err) {
    next(err);
  }
};

// PUT /api/v1/challans/:id
export const updateChallan = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const challanId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const data = updateChallanSchema.parse(req.body);
    const challan = await challanService.updateChallan(challanId, data);
    sendSuccess(res, challan);
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/challans/:id/confirm
export const confirmChallan = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const challanId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const challan = await challanService.confirmChallan(challanId, req.user!.sub);
    sendSuccess(res, challan);
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/challans/:id/cancel
export const cancelChallan = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const challanId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const challan = await challanService.cancelChallan(challanId, req.user!.sub);
    sendSuccess(res, challan);
  } catch (err) {
    next(err);
  }
};
