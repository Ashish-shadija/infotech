import { challanRepository } from '../repositories/challan.repository';
import { CreateChallanInput, UpdateChallanInput, ListChallansInput } from '../validators/challan.validator';
import { AppError } from '../utils/AppError';

export const challanService = {
  async createChallan(data: CreateChallanInput, createdById: string) {
    return challanRepository.create(data, createdById);
  },

  async listChallans(params: ListChallansInput) {
    return challanRepository.findMany(params);
  },

  async getChallan(id: string) {
    const challan = await challanRepository.findById(id);
    if (!challan) {
      throw AppError.notFound(`Sales Challan with ID '${id}' not found`);
    }
    return challan;
  },

  async updateChallan(id: string, data: UpdateChallanInput) {
    return challanRepository.update(id, data);
  },

  async confirmChallan(id: string, userId: string) {
    return challanRepository.confirm(id, userId);
  },

  async cancelChallan(id: string, userId: string) {
    return challanRepository.cancel(id, userId);
  },
};
