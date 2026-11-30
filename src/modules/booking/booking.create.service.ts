import pool from "../../db";
import { AppError } from "../../utils/AppError";
import type { BookTicketInput } from "./booking.types";


export const bookTicket = async (data: BookTicketInput, attendeeId: number) => {
  const { event_id, tickets_booked } = data;

  
  if (!event_id || typeof event_id !== 'number') {
    throw new AppError(400, 'Validation Error', [{ field: 'event_id', message: 'Event ID is required' }]);
  }
  if (!tickets_booked || typeof tickets_booked !== 'number' || tickets_booked <= 0) {
    throw new AppError(400, 'Validation Error', [{ field: 'tickets_booked', message: 'Must be at least 1' }]);
  }

  // transaction
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const eventRes = await client.query(
      'SELECT id, price, available_seats, date, organizer_id FROM events WHERE id = $1 FOR UPDATE',
      [event_id]
    );

    if (eventRes.rows.length === 0) {
      throw new AppError(404, 'Event not found');
    }

    const event = eventRes.rows[0];

    // 2. Organizer nijer event book korte parbe na
    if (event.organizer_id === attendeeId) {
      throw new AppError(403, 'Organizers cannot book their own events');
    }

    // 3. Event date past kina check
    if (new Date(event.date) < new Date()) {
      throw new AppError(400, 'Event has already passed');
    }

    // 4. Seat check
    if (event.available_seats < tickets_booked) {
      throw new AppError(400, 'Insufficient available seats for this event');
    }

    // 5. Price calculate
    const total_price = Number(event.price) * tickets_booked;

    // 6. Decrement seats
    await client.query(
      'UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2',
      [tickets_booked, event_id]
    );

    // 7. Insert booking
    const bookingRes = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`,
      [event_id, attendeeId, tickets_booked, total_price]
    );

    // TRANSACTION COMMIT
    await client.query('COMMIT');

    return bookingRes.rows[0];
  } catch (error) {
    await client.query('ROLLBACK'); 
    throw error;
  } finally {
    client.release(); 
  }
};