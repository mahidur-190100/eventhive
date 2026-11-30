import pool from "../../db";
import { AppError } from "../../utils/AppError";
import type { UpdateEventInput } from "./event.types";

export const updateEvent = async (
  id: number,
  data: UpdateEventInput,
  userId: number
) => {
  // event exisst check
  const existing = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
  if (existing.rows.length === 0) {
    throw new AppError(404, 'Event not found');
  }

  const event = existing.rows[0];

  // Ownership check 
  if (event.organizer_id !== userId) {
    throw new AppError(403, 'Forbidden');
  }

  
  if (!data || typeof data !== 'object' || Object.keys(data).length === 0) {
    throw new AppError(400, 'Validation Error', [
      { field: 'body', message: 'At least one field is required' },
    ]);
  }


  const errors: { field: string; message: string }[] = [];
  const updates: string[] = [];
  const values: any[] = [];
  let idx = 1;

  if (data.title !== undefined) {
    if (typeof data.title !== 'string' || data.title.trim() === '') {
      errors.push({ field: 'title', message: 'Title cannot be empty' });
    } else {
      updates.push(`title = $${idx++}`);
      values.push(data.title.trim());
    }
  }

  if (data.description !== undefined) {
    if (typeof data.description !== 'string' || data.description.trim() === '') {
      errors.push({ field: 'description', message: 'Description cannot be empty' });
    } else {
      updates.push(`description = $${idx++}`);
      values.push(data.description.trim());
    }
  }

  if (data.category !== undefined) {
    if (typeof data.category !== 'string' || data.category.trim() === '') {
      errors.push({ field: 'category', message: 'Category cannot be empty' });
    } else {
      updates.push(`category = $${idx++}`);
      values.push(data.category.trim());
    }
  }

  if (data.date !== undefined) {
    if (typeof data.date !== 'string' || isNaN(Date.parse(data.date))) {
      errors.push({ field: 'date', message: 'Valid date is required' });
    } else {
      updates.push(`date = $${idx++}`);
      values.push(data.date);
    }
  }

  if (data.location !== undefined) {
    if (typeof data.location !== 'string' || data.location.trim() === '') {
      errors.push({ field: 'location', message: 'Location cannot be empty' });
    } else {
      updates.push(`location = $${idx++}`);
      values.push(data.location.trim());
    }
  }

  if (data.price !== undefined) {
    if (typeof data.price !== 'number' || data.price < 0) {
      errors.push({ field: 'price', message: 'Price must be 0 or greater' });
    } else {
      updates.push(`price = $${idx++}`);
      values.push(data.price);
    }
  }

  
  if (data.total_seats !== undefined) {
    if (
      typeof data.total_seats !== 'number' ||
      !Number.isInteger(data.total_seats) ||
      data.total_seats <= 0
    ) {
      errors.push({ field: 'total_seats', message: 'Total seats must be greater than 0' });
    } else {
      
      const soldResult = await pool.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id]
      );
      const sold = Number(soldResult.rows[0].sold);
      const newAvailable = data.total_seats - sold;

      if (newAvailable < 0) {
        errors.push({
          field: 'total_seats',
          message: 'Total seats cannot be less than confirmed tickets sold',
        });
      } else {
        updates.push(`total_seats = $${idx++}`);
        values.push(data.total_seats);
        updates.push(`available_seats = $${idx++}`);
        values.push(newAvailable);
      }
    }
  }

  if (errors.length > 0) {
    throw new AppError(400, 'Validation Error', errors);
  }


  updates.push(`updated_at = NOW()`);

  
  values.push(id); 
  const query = `
    UPDATE events
    SET ${updates.join(', ')}
    WHERE id = $${idx}
    RETURNING id, title, description, category, date, location,
              total_seats, available_seats, price, organizer_id,
              created_at, updated_at
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
};