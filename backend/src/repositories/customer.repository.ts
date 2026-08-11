import { prisma } from '../lib/prisma';
import { CreateCustomerInput, UpdateCustomerInput, ListCustomersInput, ListFollowUpsInput } from '../validators/customer.validator';
import { Prisma } from '@prisma/client';

// ── Selectors ─────────────────────────────────────────────────────────────────

const customerListSelect = {
  id: true,
  name: true,
  businessName: true,
  mobile: true,
  email: true,
  customerType: true,
  status: true,
  city: true,
  state: true,
  followUpDate: true,
  creditLimit: true,
  assignedTo: { select: { id: true, name: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.CustomerSelect;

const customerDetailSelect = {
  ...customerListSelect,
  gstNumber: true,
  address: true,
  pincode: true,
  notes: true,
  assignedToId: true,
} satisfies Prisma.CustomerSelect;

// ── Repository ────────────────────────────────────────────────────────────────

export const customerRepository = {
  async create(data: CreateCustomerInput, createdByUserId?: string) {
    return prisma.customer.create({
      data: {
        name:         data.name,
        businessName: data.businessName || null,
        mobile:       data.mobile,
        email:        data.email || null,
        gstNumber:    data.gstNumber || null,
        customerType: data.customerType ?? 'RETAILER',
        status:       data.status ?? 'ACTIVE',
        creditLimit:  data.creditLimit ?? 0,
        address:      data.address || null,
        city:         data.city || null,
        state:        data.state || null,
        pincode:      data.pincode || null,
        notes:        data.notes || null,
        followUpDate: data.followUpDate ?? null,
        assignedToId: data.assignedToId ?? createdByUserId ?? null,
      },
      select: customerDetailSelect,
    });
  },

  async findMany(params: ListCustomersInput) {
    const { page, pageSize, status, customerType, search } = params;
    const skip = (page - 1) * pageSize;

    const where: Prisma.CustomerWhereInput = {
      ...(status && { status }),
      ...(customerType && { customerType }),
      ...(search && {
        OR: [
          { name:         { contains: search, mode: 'insensitive' } },
          { mobile:       { contains: search, mode: 'insensitive' } },
          { businessName: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        select: customerListSelect,
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.customer.count({ where }),
    ]);

    return { data, total };
  },

  async findById(id: string) {
    return prisma.customer.findUnique({
      where: { id },
      select: customerDetailSelect,
    });
  },

  async findByIdWithFollowUps(id: string) {
    return prisma.customer.findUnique({
      where: { id },
      select: {
        ...customerDetailSelect,
        followUps: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            note: true,
            followUpDate: true,
            createdAt: true,
            user: { select: { id: true, name: true, role: true } },
          },
        },
      },
    });
  },

  async update(id: string, data: UpdateCustomerInput) {
    return prisma.customer.update({
      where: { id },
      data: {
        ...(data.name         !== undefined && { name: data.name }),
        ...(data.businessName !== undefined && { businessName: data.businessName || null }),
        ...(data.mobile       !== undefined && { mobile: data.mobile }),
        ...(data.email        !== undefined && { email: data.email || null }),
        ...(data.gstNumber    !== undefined && { gstNumber: data.gstNumber || null }),
        ...(data.customerType !== undefined && { customerType: data.customerType }),
        ...(data.status       !== undefined && { status: data.status }),
        ...(data.creditLimit  !== undefined && { creditLimit: data.creditLimit }),
        ...(data.address      !== undefined && { address: data.address || null }),
        ...(data.city         !== undefined && { city: data.city || null }),
        ...(data.state        !== undefined && { state: data.state || null }),
        ...(data.pincode      !== undefined && { pincode: data.pincode || null }),
        ...(data.notes        !== undefined && { notes: data.notes || null }),
        ...(data.followUpDate !== undefined && { followUpDate: data.followUpDate ?? null }),
        ...(data.assignedToId !== undefined && { assignedToId: data.assignedToId ?? null }),
      },
      select: customerDetailSelect,
    });
  },

  async createFollowUp(customerId: string, userId: string, note: string, followUpDate?: Date | null) {
    // Optionally update customer.followUpDate when one is provided
    const [followUp] = await prisma.$transaction([
      prisma.customerFollowUp.create({
        data: {
          customerId,
          userId,
          note,
          followUpDate: followUpDate ?? null,
        },
        select: {
          id: true,
          note: true,
          followUpDate: true,
          createdAt: true,
          user: { select: { id: true, name: true, role: true } },
        },
      }),
      ...(followUpDate
        ? [prisma.customer.update({ where: { id: customerId }, data: { followUpDate } })]
        : []),
    ]);

    return followUp;
  },

  async listFollowUps(customerId: string, params: ListFollowUpsInput) {
    const where = { customerId };
    const [data, total] = await Promise.all([
      prisma.customerFollowUp.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (params.page - 1) * params.pageSize,
        take: params.pageSize,
        select: {
          id: true,
          note: true,
          followUpDate: true,
          createdAt: true,
          user: { select: { id: true, name: true, role: true } },
        },
      }),
      prisma.customerFollowUp.count({ where }),
    ]);
    return { data, total };
  },
};
