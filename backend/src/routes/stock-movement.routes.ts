import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { listStockMovements } from '../controllers/stock-movement.controller';

export const stockMovementsRouter = Router();

stockMovementsRouter.use(authenticate);
stockMovementsRouter.get('/', listStockMovements);
