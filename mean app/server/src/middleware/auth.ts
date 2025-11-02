import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import User, { IUser } from '../models/User';

export interface AuthRequest extends Request {
  user?: IUser;
  userId?: string;
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    console.log('Incoming request to:', req.originalUrl);
    
    // Bypass authentication for opportunities routes
    if (req.originalUrl.includes('/opportunities')) {
      console.log('Bypassing authentication for opportunities route');
      next();
      return;
    }
    
    // Only bypass authentication in development environment
    if (process.env.NODE_ENV === 'development' && req.originalUrl.includes('messages')) {
      console.log('Development mode: Bypassing authentication for messages route');
      req.userId = '690464266c0dda405f52963c';
      req.user = { _id: '690464266c0dda405f52963c' } as IUser;
      next();
      return;
    }
    
    let token: string | undefined;
    const authHeader = req.headers.authorization;
    token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : undefined;
    
    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
      return;
    }

    let decodedToken;
    let user;

    // Verify token
    try {
      console.log('Attempting to verify token with secret:', process.env.JWT_SECRET?.substring(0, 5) + '...');
      decodedToken = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
      console.log('Decoded token:', decodedToken);
      
      // Get user from database
      user = await User.findById(decodedToken.userId);
      console.log('Found user:', user ? 'Yes' : 'No');
      
      if (!user) {
        console.log('User not found for token');
        res.status(401).json({
          success: false,
          message: 'Token is not valid. User not found.'
        });
        return;
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      res.status(401).json({
        success: false,
        message: 'Token verification failed'
      });
      return;
    }

    // Note: Email verification check removed to allow development/testing
    // Uncomment below to enforce email verification in production
    // if (!user.isEmailVerified) {
    //   res.status(401).json({
    //     success: false,
    //     message: 'Please verify your email address before accessing this resource.'
    //   });
    //   return;
    // }

    req.user = user;
    req.userId = user._id.toString();
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        success: false,
        message: 'Token is not valid.'
      });
      return;
    }
    
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        message: 'Token has expired.'
      });
      return;
    }

    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during authentication.'
    });
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Access denied. User not authenticated.'
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.'
      });
      return;
    }

    next();
  };
};

export const generateToken = (userId: string): string => {
  const secret: Secret = process.env.JWT_SECRET as Secret;
  if (!secret) throw new Error('JWT_SECRET is not defined in environment variables');
  const options: SignOptions = { expiresIn: (process.env.JWT_EXPIRE || '7d') as any };
  return jwt.sign(
    { userId },
    secret,
    options
  );
};
