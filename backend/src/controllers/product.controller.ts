import { Request, Response, NextFunction } from 'express';
import { productService } from '../services/product.service';
import { listProductsSchema, updateProductPriceSchema } from '../validators/product.validator';
import { sendSuccess, sendPaginated } from '../utils/response';

// GET /api/v1/products
export const listProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const params = listProductsSchema.parse(req.query);
    const { data, total } = await productService.listProducts(params);
    sendPaginated(res, data, { page: params.page, pageSize: params.pageSize, total });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/products/:id
export const getProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const productId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const product = await productService.getProduct(productId);
    sendSuccess(res, product);
  } catch (err) {
    next(err);
  }
};

// PUT /api/v1/products/:id/price
export const updateProductPrice = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const productId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { unitPrice, name } = updateProductPriceSchema.parse(req.body);
    const product = await productService.updatePriceAndName(productId, unitPrice, name);
    sendSuccess(res, product);
  } catch (err) {
    next(err);
  }
};
