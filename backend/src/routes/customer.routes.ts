import { Router } from 'express';
import {
  createCustomer,
  listCustomers,
  getCustomer,
  updateCustomer,
  addFollowUp,
  listFollowUps,
} from '../controllers/customer.controller';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';

export const customersRouter = Router();

// All customer routes require authentication
customersRouter.use(authenticate);

// GET  /api/v1/customers        — all authenticated roles can list
customersRouter.get('/', listCustomers);

// POST /api/v1/customers        — ADMIN and SALES only
customersRouter.post('/', requireRole('ADMIN', 'SALES'), createCustomer);

// GET  /api/v1/customers/:id    — all authenticated roles
customersRouter.get('/:id', getCustomer);

// PUT  /api/v1/customers/:id    — ADMIN and SALES only
customersRouter.put('/:id', requireRole('ADMIN', 'SALES'), updateCustomer);

// POST /api/v1/customers/:id/followups  — ADMIN and SALES only
customersRouter.post('/:id/followups', requireRole('ADMIN', 'SALES'), addFollowUp);

// GET  /api/v1/customers/:id/followups  — all authenticated roles
customersRouter.get('/:id/followups', listFollowUps);
