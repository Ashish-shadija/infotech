import { Request, Response, NextFunction } from 'express';
import { stockMovementService } from '../services/stock-movement.service';
import { listStockMovementsSchema } from '../validators/stock-movement.validator';
import { sendPaginated } from '../utils/response';

export const listStockMovements = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const params = listStockMovementsSchema.parse(req.query);
    const { data, total } = await stockMovementService.listStockMovements(params);
    sendPaginated(res, data, { page: params.page, pageSize: params.pageSize, total });
  } catch (err) {
    next(err);
  }
};
