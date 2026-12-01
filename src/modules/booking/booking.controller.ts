import type { Request, Response, NextFunction } from 'express';
import { bookTicket } from './booking.create.service';
import { getUserBookings } from './booking.list.service';
import { cancelBooking } from './booking.cancel.service';
import { AppError } from '../../utils/AppError';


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
}



export const cancel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id) || id <= 0) {
      throw new AppError(400, 'Invalid booking id');
    }

    const userId = req.user!.id;
    const booking = await cancelBooking(id, userId);

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking,
    });
  } catch (error) {
    next(error);
  }

};