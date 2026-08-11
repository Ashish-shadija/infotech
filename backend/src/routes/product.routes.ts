import { Router } from 'express';
import { createProduct, listProducts, getProduct, updateProductPrice } from '../controllers/product.controller';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';

export const productsRouter = Router();

productsRouter.use(authenticate);

// GET /api/v1/products — all authenticated roles can read
productsRouter.get('/', listProducts);
productsRouter.post('/', requireRole('ADMIN', 'WAREHOUSE'), createProduct);

// GET /api/v1/products/:id — all authenticated roles
productsRouter.get('/:id', getProduct);

// PUT /api/v1/products/:id/price — ADMIN and WAREHOUSE can update product price/details
productsRouter.put('/:id/price', requireRole('ADMIN', 'WAREHOUSE'), updateProductPrice);
