import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { ListStockMovementsInput } from '../validators/stock-movement.validator';

export const stockMovementRepository = {
  async findMany(params: ListStockMovementsInput) {
    const where: Prisma.StockMovementWhereInput = {
      ...(params.productId && { productId: params.productId }),
      ...(params.type && { type: params.type }),
    };

    const [data, total] = await Promise.all([
      prisma.stockMovement.findMany({
        where,
        skip: (params.page - 1) * params.pageSize,
        take: params.pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          product: { select: { id: true, name: true, sku: true } },
          user: { select: { id: true, name: true, role: true } },
        },
      }),
      prisma.stockMovement.count({ where }),
    ]);

    return { data, total };
  },
};
