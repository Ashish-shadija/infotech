import { prisma } from '../lib/prisma';
import { ListProductsInput } from '../validators/product.validator';
import { Prisma } from '@prisma/client';

export const productRepository = {
  async findMany(params: ListProductsInput) {
    const { page, pageSize, search } = params;
    const skip = (page - 1) * pageSize;

    const where: Prisma.ProductWhereInput = {
      isActive: true,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { sku:  { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { name: 'asc' },
        skip,
        take: pageSize,
      }),
      prisma.product.count({ where }),
    ]);

    return { data, total };
  },

  async findById(id: string) {
    return prisma.product.findUnique({ where: { id } });
  },

  async findByIds(ids: string[]) {
    return prisma.product.findMany({
      where: { id: { in: ids } },
    });
  },

  async updatePriceAndName(id: string, unitPrice: number, name?: string) {
    return prisma.product.update({
      where: { id },
      data: {
        unitPrice,
        ...(name && { name }),
      },
    });
  },
};
