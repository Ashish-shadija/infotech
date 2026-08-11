import { stockMovementRepository } from '../repositories/stock-movement.repository';
import { ListStockMovementsInput } from '../validators/stock-movement.validator';

export const stockMovementService = {
  listStockMovements: (params: ListStockMovementsInput) => stockMovementRepository.findMany(params),
};
