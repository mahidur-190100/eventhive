import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";
import jwt from "jsonwebtoken";
import config from "../config";


type JwtPayloadType = {
  id: number;
  role: 'attendee' | 'organizer';
};

const auth = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError(401, 'Unauthorized');
    }

    // Bearer token
    let token: string;
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    } else {
      token = authHeader;
    }

    if (!token) {
      throw new AppError(401, 'Unauthorized');
    }

    const decoded = jwt.verify(token, config.jwt_secret) as JwtPayloadType;

    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(new AppError(401, 'Unauthorized'));
    }
  }
};

export const authorize = (...roles: Array<'attendee' | 'organizer'>) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, 'Forbidden'));
    }
    next();
  };
};


export const authMiddleware ={
    auth,
    authorize,
}