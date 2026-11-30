import type { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';


export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = await authService.signup(req.body);
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
}
  export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = await authService.login(req.body);
    res.status(200).json({
      success: true,
      message: 'Login successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }

};

export const authController  ={
    signup,
    login, 

}