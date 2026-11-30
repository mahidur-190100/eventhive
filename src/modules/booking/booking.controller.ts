import type { Request, Response, NextFunction } from 'express';
import { bookTicket } from './booking.create.service';


export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const booking = await bookTicket(req.body, userId);

    res.status(201).json({
      success: true,
      message: 'Tickets booked successfully',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};