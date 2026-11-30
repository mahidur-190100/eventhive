import type { Request, Response, NextFunction } from 'express';
import { createEvent } from './event.create.service';
import { getAllEvents } from './event.list.service';
import { AppError } from '../../utils/AppError';
import { getEventById } from './event.get.service';
import { updateEvent } from './event.update.service';
import type { UpdateEventInput } from './event.types';
import { deleteEvent } from './event.delete.service';


export const create = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizerId = req.user!.id; // auth middleware theke
    const event = await createEvent(req.body, organizerId);

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event,
    });
  } catch (error) {
    next(error);
  }
}

//list
export const list = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const search = req.query.search as string | undefined;
    const events = await getAllEvents(search);

    res.status(200).json({
      success: true,
      message: 'Events retrieved successfully',
      data: events,
    });
  } catch (error) {
    next(error);
  }
}

// getbyID
  export const getById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id) || id <= 0) {
      throw new AppError(400, 'Invalid event id');
    }

    const event = await getEventById(id);

    res.status(200).json({
      success: true,
      message: 'Event retrieved successfully',
      data: event,
    });
  } catch (error) {
    next(error);
  }

}
export const update = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id) || id <= 0) {
      throw new AppError(400, 'Invalid event id');
    }

    const userId = req.user!.id;
    const event = await updateEvent(id, req.body as UpdateEventInput, userId);

    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: event,
    });
  } catch (error) {
    next(error);
  }
}

export const remove = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id) || id <= 0) {
      throw new AppError(400, 'Invalid event id');
    }

    const userId = req.user!.id;
    await deleteEvent(id, userId);

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }

};
