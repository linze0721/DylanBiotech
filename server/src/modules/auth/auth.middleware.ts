import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { catchAsync } from '../core/utils/catchAsync'; // Use catchAsync
import { UserService } from '../users/user.service'; // Use UserService
import { UserRole } from '../users/models/user.model';
import { JWT_ACCESS_SECRET } from '../core/config/env.config';
import { AppError } from '../core/errors/AppError';

const userService = new UserService();

// protect middleware with correct return type: Promise<void>
export const protect = catchAsync(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  let token: string | undefined;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies?.auth_token) {
    token = req.cookies.auth_token;
  }

  if (!token) {
    throw new AppError('Not authorized, no token', 401);
  }

  try {
    const decoded = jwt.verify(token, JWT_ACCESS_SECRET) as { id: string };

    const user = await userService.findById(decoded.id);

    if (!user) {
      throw new AppError('User not found', 401);
    }

    // Prevent deleted users from accessing protected routes
    if (user.isDeleted) {
      throw new AppError('Account has been deleted', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError('Not authorized, token failed', 401);
  }
});


export const isAdmin = (req: Request, res: Response, next: NextFunction): void => {
  const user = req.user;
  if (user && user.role === UserRole.ADMIN) {
    next();
  } else {
    // Note: Middleware that is NOT async (not using catchAsync) needs to call next(error)
    // But since this is synchronous and simple, we can just throw if we were inside catchAsync or call next with error.
    // However, existing code was sending res.status...
    // Let's stick to standard Express error handling: next(new AppError(...))
    next(new AppError('Not authorized as admin', 403));
  }
};

export const restrictToAdmin = isAdmin;

export const requireSuperAdmin = (req: Request, res: Response, next: NextFunction): void => {
  const user = req.user;
  if (user && user.isSuperAdmin && user.isSuperAdmin()) {
    next();
  } else {
    next(new AppError('Not authorized. Super Admin only.', 403));
  }
};

export const requirePermission = (permissions: import('../../types/permissions').Permission[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = req.user;

    if (!user || user.role !== UserRole.ADMIN) {
      return next(new AppError('Not authorized as admin', 403));
    }

    if (user.isSuperAdmin && user.isSuperAdmin()) {
      return next(); // Super admins bypass granular permission checks
    }

    const hasRequiredAccess = permissions.some((permission) =>
      user.hasPermission && user.hasPermission(permission)
    );

    if (hasRequiredAccess) {
      next();
    } else {
      next(new AppError('Not authorized. Insufficient permissions.', 403));
    }
  };
};

export const optionalProtect = catchAsync(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  let token: string | undefined;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies?.auth_token) {
    token = req.cookies.auth_token;
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_ACCESS_SECRET) as { id: string };
      const user = await userService.findById(decoded.id);

      if (user && !user.isDeleted) {
        req.user = user;
      }
    } catch (error) {
      // If token is invalid/expired, just continue as guest
      // console.error('Optional auth failed:', error);
    }
  }
  next();
});
