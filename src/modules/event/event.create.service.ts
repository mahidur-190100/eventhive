import pool from "../../db";
import { AppError } from "../../utils/AppError";
import type { CreateEventInput } from "./event.types";


export const createEvent = async (
  data: CreateEventInput,
  organizerId: number) => {
     if (!data || typeof data !== 'object') {
    throw new AppError(400, 'Validation Error', [
      { field: 'body', message: 'Request body is required' },
    ]);
  }
  const { title, description, category, date, location, total_seats, price } = data;

  // validation
  const errors: { field: string; message: string }[] = [];

  if (!title || typeof title !== 'string' || title.trim() === '') {
    errors.push({ field: 'title', message: 'Title is required' });
  }
  if (!description || typeof description !== 'string' || description.trim() === '') {
    errors.push({ field: 'description', message: 'Description is required' });
  }
  if (!category || typeof category !== 'string' || category.trim() === '') {
    errors.push({ field: 'category', message: 'Category is required' });
  }
  if (!date || typeof date !== 'string' || isNaN(Date.parse(date))) {
    errors.push({ field: 'date', message: 'Valid date is required' });
  }
  if (!location || typeof location !== 'string' || location.trim() === '') {
    errors.push({ field: 'location', message: 'Location is required' });
  }
  if (
    total_seats === undefined ||
    typeof total_seats !== 'number' ||
    !Number.isInteger(total_seats) ||
    total_seats <= 0
  ) {
    errors.push({ field: 'total_seats', message: 'Total seats must be greater than 0' });
  }
  if (
    price === undefined ||
    typeof price !== 'number' ||
    price < 0
  ) {
    errors.push({ field: 'price', message: 'Price must be 0 or greater' });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'Validation Error', errors);
  }

  // ===== Insert =====
  const result = await pool.query(
    `INSERT INTO events
    (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING id, title, description, category, date, location,
    total_seats, available_seats, price, organizer_id,
    created_at, updated_at`,
    [
      title.trim(),
      description.trim(),
      category.trim(),
      date,
      location.trim(),
      total_seats,
      total_seats,
      price,
      organizerId,
    ]
  );

  return result.rows[0];
};