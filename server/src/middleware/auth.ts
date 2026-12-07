import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { Admin } from '../models/Admin';
import { ApiError } from '../utils/ApiError';

export interface AuthRequest extends Request {
  admin?: {
    id: string;
    email: string;
    name: string;
  };
}

export async function requireAdmin(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const cookieToken = req.cookies?.ranive_admin_token || '';
    const token = bearerToken || cookieToken;

    if (!token) {
      return next(new ApiError(401, 'Authentication required. Please log in.'));
    }

    if (!env.jwtSecret) {
      return next(new ApiError(500, 'JWT_SECRET is not configured on the server.'));
    }

    const decoded = jwt.verify(token, env.jwtSecret) as {
      id: string;
      email: string;
      role: string;
    };

    if (!decoded?.id || decoded.role !== 'admin') {
      return next(new ApiError(403, 'Access denied. Admin privileges required.'));
    }

    const admin = await Admin.findById(decoded.id).select('_id email name role').lean();
    if (!admin) {
      return next(new ApiError(401, 'Admin account no longer exists.'));
    }

    req.admin = {
      id: admin._id.toString(),
      email: admin.email,
      name: admin.name,
    };

    next();
  } catch {
    next(new ApiError(401, 'Invalid or expired authentication session.'));
  }
}
