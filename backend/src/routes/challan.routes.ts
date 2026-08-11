import { Router } from 'express';
import {
  createChallan,
  listChallans,
  getChallan,
  updateChallan,
  confirmChallan,
  cancelChallan,
} from '../controllers/challan.controller';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';

export const challansRouter = Router();

// All challan routes require authentication
challansRouter.use(authenticate);

// WAREHOUSE role has NO ACCESS to Sales Challans (returns 403)
// ACCOUNTS role has read-only access (GET list, GET detail)
// ADMIN and SALES roles have full access

// GET /api/v1/challans — ADMIN, SALES, ACCOUNTS allowed
challansRouter.get('/', requireRole('ADMIN', 'SALES', 'ACCOUNTS'), listChallans);

// POST /api/v1/challans — ADMIN and SALES allowed
challansRouter.post('/', requireRole('ADMIN', 'SALES'), createChallan);

// GET /api/v1/challans/:id — ADMIN, SALES, ACCOUNTS allowed
challansRouter.get('/:id', requireRole('ADMIN', 'SALES', 'ACCOUNTS'), getChallan);

// PUT /api/v1/challans/:id — ADMIN and SALES allowed
challansRouter.put('/:id', requireRole('ADMIN', 'SALES'), updateChallan);

// POST /api/v1/challans/:id/confirm — ADMIN and SALES allowed
challansRouter.post('/:id/confirm', requireRole('ADMIN', 'SALES'), confirmChallan);

// POST /api/v1/challans/:id/cancel — ADMIN and SALES allowed
challansRouter.post('/:id/cancel', requireRole('ADMIN', 'SALES'), cancelChallan);
