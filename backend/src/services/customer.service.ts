import { customerRepository } from '../repositories/customer.repository';
import {
  CreateCustomerInput,
  UpdateCustomerInput,
  AddFollowUpInput,
  ListCustomersInput,
  ListFollowUpsInput,
} from '../validators/customer.validator';
import { AppError } from '../utils/AppError';

export const customerService = {
  async createCustomer(data: CreateCustomerInput, createdByUserId?: string) {
    return customerRepository.create(data, createdByUserId);
  },

  async listCustomers(params: ListCustomersInput) {
    return customerRepository.findMany(params);
  },

  async getCustomer(id: string) {
    const customer = await customerRepository.findByIdWithFollowUps(id);
    if (!customer) {
      throw AppError.notFound(`Customer with id '${id}' not found`, 'CUSTOMER_NOT_FOUND');
    }
    return customer;
  },

  async updateCustomer(id: string, data: UpdateCustomerInput) {
    const existing = await customerRepository.findById(id);
    if (!existing) {
      throw AppError.notFound(`Customer with id '${id}' not found`, 'CUSTOMER_NOT_FOUND');
    }

    // If deactivating, check for confirmed challans (placeholder — Challan model not yet built)
    // When Challan model is added: query prisma.challan.count({ where: { customerId: id, status: 'CONFIRMED' }})
    // For now, no confirmed challans exist yet — proceed safely.

    return customerRepository.update(id, data);
  },

  async addFollowUp(customerId: string, userId: string, data: AddFollowUpInput) {
    const existing = await customerRepository.findById(customerId);
    if (!existing) {
      throw AppError.notFound(`Customer with id '${customerId}' not found`, 'CUSTOMER_NOT_FOUND');
    }

    return customerRepository.createFollowUp(
      customerId,
      userId,
      data.note,
      data.followUpDate ?? null,
    );
  },

  async listFollowUps(customerId: string, params: ListFollowUpsInput) {
    const existing = await customerRepository.findById(customerId);
    if (!existing) {
      throw AppError.notFound(`Customer with id '${customerId}' not found`, 'CUSTOMER_NOT_FOUND');
    }

    return customerRepository.listFollowUps(customerId, params);
  },
};
