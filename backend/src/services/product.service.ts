import { productRepository } from '../repositories/product.repository';
import { CreateProductInput, ListProductsInput } from '../validators/product.validator';
import { AppError } from '../utils/AppError';

export const productService = {
  async createProduct(data: CreateProductInput) {
    return productRepository.create(data);
  },

  async listProducts(params: ListProductsInput) {
    return productRepository.findMany(params);
  },

  async getProduct(id: string) {
    const product = await productRepository.findById(id);
    if (!product) {
      throw AppError.notFound(`Product with ID '${id}' not found`);
    }
    return product;
  },

  async updatePriceAndName(id: string, unitPrice: number, name?: string) {
    const product = await productRepository.findById(id);
    if (!product) {
      throw AppError.notFound(`Product with ID '${id}' not found`);
    }
    return productRepository.updatePriceAndName(id, unitPrice, name);
  },
};
