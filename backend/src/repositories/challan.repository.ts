import { prisma } from '../lib/prisma';
import { CreateChallanInput, UpdateChallanInput, ListChallansInput } from '../validators/challan.validator';
import { AppError } from '../utils/AppError';
import { Prisma } from '@prisma/client';

// ── Selectors ─────────────────────────────────────────────────────────────────

const challanListSelect = {
  id: true,
  challanNumber: true,
  status: true,
  totalQuantity: true,
  totalAmount: true,
  createdAt: true,
  updatedAt: true,
  customer: {
    select: { id: true, name: true, businessName: true, mobile: true },
  },
  createdBy: {
    select: { id: true, name: true, role: true },
  },
} satisfies Prisma.SalesChallanSelect;

const challanDetailSelect = {
  ...challanListSelect,
  customerId: true,
  notes: true,
  createdById: true,
  items: {
    select: {
      id: true,
      productId: true,
      quantity: true,
      productNameSnapshot: true,
      productSkuSnapshot: true,
      unitPriceSnapshot: true,
      subtotal: true,
    },
  },
} satisfies Prisma.SalesChallanSelect;

// ── Auto-generate Challan Number ──────────────────────────────────────────────
async function generateChallanNumber(tx: Prisma.TransactionClient): Promise<string> {
  const currentYear = new Date().getFullYear();

  const seq = await tx.challanSequence.upsert({
    where:  { year: currentYear },
    update: { lastSequence: { increment: 1 } },
    create: { year: currentYear, lastSequence: 1 },
  });

  const paddedSeq = String(seq.lastSequence).padStart(5, '0');
  return `CH-${currentYear}-${paddedSeq}`;
}

export const challanRepository = {
  async create(data: CreateChallanInput, createdById: string) {
    return prisma.$transaction(async (tx) => {
      // Verify customer exists
      const customer = await tx.customer.findUnique({ where: { id: data.customerId } });
      if (!customer) throw AppError.notFound(`Customer '${data.customerId}' not found`);

      // Verify all products exist
      const productIds = data.items.map((i) => i.productId);
      const products = await tx.product.findMany({ where: { id: { in: productIds } } });
      const productMap = new Map(products.map((p) => [p.id, p]));

      for (const item of data.items) {
        if (!productMap.has(item.productId)) {
          throw AppError.notFound(`Product with ID '${item.productId}' not found`);
        }
      }

      // Generate sequence
      const challanNumber = await generateChallanNumber(tx);

      // Calculate totals and snapshot items
      let totalQuantity = 0;
      let totalAmount = 0;

      const itemsToCreate = data.items.map((item) => {
        const prod = productMap.get(item.productId)!;
        const priceNum = Number(prod.unitPrice);
        const itemSubtotal = priceNum * item.quantity;

        totalQuantity += item.quantity;
        totalAmount += itemSubtotal;

        return {
          productId:           prod.id,
          quantity:            item.quantity,
          productNameSnapshot: prod.name,
          productSkuSnapshot:  prod.sku,
          unitPriceSnapshot:   priceNum,
          subtotal:            itemSubtotal,
        };
      });

      // Create Challan record
      return tx.salesChallan.create({
        data: {
          challanNumber,
          customerId: data.customerId,
          status: 'DRAFT',
          totalQuantity,
          totalAmount,
          notes: data.notes || null,
          createdById,
          items: {
            create: itemsToCreate,
          },
        },
        select: challanDetailSelect,
      });
    });
  },

  async findMany(params: ListChallansInput) {
    const { page, pageSize, status, customerId, search } = params;
    const skip = (page - 1) * pageSize;

    const where: Prisma.SalesChallanWhereInput = {
      ...(status     && { status }),
      ...(customerId && { customerId }),
      ...(search     && {
        OR: [
          { challanNumber: { contains: search, mode: 'insensitive' } },
          { customer: { name: { contains: search, mode: 'insensitive' } } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      prisma.salesChallan.findMany({
        where,
        select: challanListSelect,
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.salesChallan.count({ where }),
    ]);

    return { data, total };
  },

  async findById(id: string) {
    return prisma.salesChallan.findUnique({
      where: { id },
      select: challanDetailSelect,
    });
  },

  async update(id: string, data: UpdateChallanInput) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.salesChallan.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!existing) {
        throw AppError.notFound(`Challan with ID '${id}' not found`);
      }

      if (existing.status !== 'DRAFT') {
        throw AppError.conflict(
          `Cannot edit challan ${existing.challanNumber} because it is already ${existing.status}`,
          'CHALLAN_NOT_DRAFT',
        );
      }

      const targetCustomerId = data.customerId || existing.customerId;

      // If updating items
      if (data.items && data.items.length > 0) {
        const productIds = data.items.map((i) => i.productId);
        const products = await tx.product.findMany({ where: { id: { in: productIds } } });
        const productMap = new Map(products.map((p) => [p.id, p]));

        for (const item of data.items) {
          if (!productMap.has(item.productId)) {
            throw AppError.notFound(`Product with ID '${item.productId}' not found`);
          }
        }

        // Delete old items
        await tx.salesChallanItem.deleteMany({ where: { challanId: id } });

        let totalQuantity = 0;
        let totalAmount = 0;

        const newItems = data.items.map((item) => {
          const prod = productMap.get(item.productId)!;
          const priceNum = Number(prod.unitPrice);
          const itemSubtotal = priceNum * item.quantity;

          totalQuantity += item.quantity;
          totalAmount += itemSubtotal;

          return {
            productId:           prod.id,
            quantity:            item.quantity,
            productNameSnapshot: prod.name,
            productSkuSnapshot:  prod.sku,
            unitPriceSnapshot:   priceNum,
            subtotal:            itemSubtotal,
          };
        });

        return tx.salesChallan.update({
          where: { id },
          data: {
            customerId: targetCustomerId,
            ...(data.notes !== undefined && { notes: data.notes || null }),
            totalQuantity,
            totalAmount,
            items: { create: newItems },
          },
          select: challanDetailSelect,
        });
      }

      return tx.salesChallan.update({
        where: { id },
        data: {
          customerId: targetCustomerId,
          ...(data.notes !== undefined && { notes: data.notes || null }),
        },
        select: challanDetailSelect,
      });
    });
  },

  async confirm(id: string, userId: string) {
    return prisma.$transaction(async (tx) => {
      const challan = await tx.salesChallan.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!challan) {
        throw AppError.notFound(`Challan with ID '${id}' not found`);
      }

      if (challan.status !== 'DRAFT') {
        throw AppError.conflict(
          `Cannot confirm challan ${challan.challanNumber} because it is currently ${challan.status}`,
          'CHALLAN_NOT_DRAFT',
        );
      }

      // Re-fetch current live stock for all products in this transaction
      const productIds = challan.items.map((item) => item.productId);
      const liveProducts = await tx.product.findMany({
        where: { id: { in: productIds } },
      });

      const productMap = new Map(liveProducts.map((p) => [p.id, p]));

      // Check stock availability
      const shortItems: Array<{
        productId: string;
        productName: string;
        requested: number;
        available: number;
        shortBy: number;
      }> = [];

      for (const item of challan.items) {
        const prod = productMap.get(item.productId);
        const available = prod ? prod.currentStock : 0;

        if (available < item.quantity) {
          shortItems.push({
            productId:   item.productId,
            productName: item.productNameSnapshot,
            requested:   item.quantity,
            available,
            shortBy:     item.quantity - available,
          });
        }
      }

      // If ANY item has insufficient stock, ROLL BACK whole transaction
      if (shortItems.length > 0) {
        const shortNames = shortItems
          .map((s) => `${s.productName} (Requested: ${s.requested}, Stock: ${s.available}, Short: ${s.shortBy})`)
          .join('; ');

        throw new AppError(
          `Insufficient stock to confirm challan ${challan.challanNumber}: ${shortNames}`,
          'INSUFFICIENT_STOCK',
          400,
        );
      }

      // All items have sufficient stock — proceed with atomic stock movements & stock decrements
      for (const item of challan.items) {
        // Decrement Product.currentStock
        await tx.product.update({
          where: { id: item.productId },
          data: {
            currentStock: { decrement: item.quantity },
          },
        });

        // Create StockMovement record
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type:      'OUT',
            quantity:  item.quantity,
            reason:    `Sales Challan ${challan.challanNumber}`,
            userId,
          },
        });
      }

      // Set challan status to CONFIRMED
      return tx.salesChallan.update({
        where: { id },
        data: { status: 'CONFIRMED' },
        select: challanDetailSelect,
      });
    });
  },

  async cancel(id: string, userId: string) {
    return prisma.$transaction(async (tx) => {
      const challan = await tx.salesChallan.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!challan) {
        throw AppError.notFound(`Challan with ID '${id}' not found`);
      }

      if (challan.status === 'CANCELLED') {
        throw AppError.conflict(`Challan ${challan.challanNumber} is already cancelled`);
      }

      // If CONFIRMED, reverse the stock movements and restore stock
      if (challan.status === 'CONFIRMED') {
        for (const item of challan.items) {
          // Increment Product.currentStock back
          await tx.product.update({
            where: { id: item.productId },
            data: {
              currentStock: { increment: item.quantity },
            },
          });

          // Create offsetting IN StockMovement
          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              type:      'IN',
              quantity:  item.quantity,
              reason:    `Challan ${challan.challanNumber} cancelled`,
              userId,
            },
          });
        }
      }

      // Set status to CANCELLED
      return tx.salesChallan.update({
        where: { id },
        data: { status: 'CANCELLED' },
        select: challanDetailSelect,
      });
    });
  },
};
