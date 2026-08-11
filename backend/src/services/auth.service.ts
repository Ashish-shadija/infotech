import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';
import { JwtPayload } from '../types';

export const authService = {
  async login(email: string, password: string): Promise<{ token: string; user: object }> {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw AppError.internal('JWT_SECRET not configured');

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      throw AppError.unauthorized('Invalid email or password');
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw AppError.unauthorized('Invalid email or password');
    }

    const payload: JwtPayload = {
      sub:   user.id,
      email: user.email,
      role:  user.role as JwtPayload['role'],
    };

    const expiresIn = process.env.JWT_EXPIRES_IN || '8h';
    const token = jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);

    return {
      token,
      user: {
        id:    user.id,
        email: user.email,
        name:  user.name,
        role:  user.role,
      },
    };
  },

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, role: true, isActive: true, createdAt: true },
    });
    if (!user) throw AppError.notFound('User not found');
    return user;
  },
};
