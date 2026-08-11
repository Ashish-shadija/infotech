import { Request, Response, NextFunction } from 'express';
import { customerService } from '../services/customer.service';
import {
  createCustomerSchema,
  updateCustomerSchema,
  addFollowUpSchema,
  listCustomersSchema,
  listFollowUpsSchema,
} from '../validators/customer.validator';
import { sendSuccess, sendPaginated } from '../utils/response';

// POST /api/v1/customers
export const createCustomer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = createCustomerSchema.parse(req.body);
    const customer = await customerService.createCustomer(data, req.user?.sub);
    sendSuccess(res, customer, 201);
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/customers
export const listCustomers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const params = listCustomersSchema.parse(req.query);
    const { data, total } = await customerService.listCustomers(params);
    sendPaginated(res, data, { page: params.page, pageSize: params.pageSize, total });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/customers/:id
export const getCustomer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const customerId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const customer = await customerService.getCustomer(customerId);
    sendSuccess(res, customer);
  } catch (err) {
    next(err);
  }
};

// PUT /api/v1/customers/:id
export const updateCustomer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const customerId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const data = updateCustomerSchema.parse(req.body);
    const customer = await customerService.updateCustomer(customerId, data);
    sendSuccess(res, customer);
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/customers/:id/followups
export const addFollowUp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const customerId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const data = addFollowUpSchema.parse(req.body);
    const followUp = await customerService.addFollowUp(customerId, req.user!.sub, data);
    sendSuccess(res, followUp, 201);
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/customers/:id/followups
export const listFollowUps = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const customerId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const params = listFollowUpsSchema.parse(req.query);
    const { data, total } = await customerService.listFollowUps(customerId, params);
    sendPaginated(res, data, { page: params.page, pageSize: params.pageSize, total });
  } catch (err) {
    next(err);
  }
};
