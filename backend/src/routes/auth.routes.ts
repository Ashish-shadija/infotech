import { Router } from 'express';
import { login, getMe } from '../controllers/auth.controller';
import { authenticate } from '../middleware/authenticate';

export const authRouter = Router();

// POST /api/v1/auth/login   — public
authRouter.post('/login', login);

// GET  /api/v1/auth/me      — requires valid JWT
authRouter.get('/me', authenticate, getMe);
