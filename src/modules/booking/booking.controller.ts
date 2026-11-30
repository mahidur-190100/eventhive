import type { Request, Response, NextFunction } from 'express';
import { bookTicket } from './booking.create.service';
import { getUserBookings } from './booking.list.service';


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
}
export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const bookings = await getUserBookings(userId);

    res.status(200).json({
      success: true,
      message: 'Bookings retrieved successfully',
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};