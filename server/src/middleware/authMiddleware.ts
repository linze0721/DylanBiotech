import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/UserModel';
import { JWT_ACCESS_SECRET } from '../config/env';

// protect middleware with correct return type: Promise<void>
export const protect = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  let token: string | undefined;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies?.auth_token) {
    token = req.cookies.auth_token;
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token');
  }

  try {
    const decoded = jwt.verify(token, JWT_ACCESS_SECRET) as { id: string };

    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      res.status(401);
      throw new Error('User not found');
    }

    // Prevent deleted users from accessing protected routes
    if (user.isDeleted) {
      res.status(401);
      throw new Error('Account has been deleted');
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    throw new Error('Not authorized, token failed');
  }
});


export const isAdmin = (req: Request, res: Response, next: NextFunction): void => {
  const user = req.user;
  if (user && user.role === 'admin') {
    next();
  } else {
    res.status(403);
    const error = new Error('Not authorized as admin');
  }
};

export const optionalProtect = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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
      const user = await User.findById(decoded.id).select('-password');

      if (user && !user.isDeleted) {
        req.user = user;
      }
    } catch (error) {
      // If token is invalid/expired, just continue as guest
      console.error('Optional auth failed:', error);
    }
  }
  next();
});
