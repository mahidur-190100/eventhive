import pool from '../../db';
import { AppError } from '../../utils/AppError';

export const cancelBooking = async (bookingId: number, userId: number) => {
  // ===== TRANSACTION START =====
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    
    const bookingRes = await client.query(
      'SELECT * FROM bookings WHERE id = $1 FOR UPDATE',
      [bookingId]
    );

    if (bookingRes.rows.length === 0) {
      throw new AppError(404, 'Booking not found');
    }

    const booking = bookingRes.rows[0];


    if (booking.attendee_id !== userId) {
      throw new AppError(403, 'Forbidden');
    }

    // cancaleed check
    if (booking.status === 'cancelled') {
      throw new AppError(409, 'Booking is already cancelled');
    }

    // Event date past kina check
    const eventRes = await client.query(
      'SELECT date FROM events WHERE id = $1',
      [booking.event_id]
    );

    if (new Date(eventRes.rows[0].date) < new Date()) {
      throw new AppError(400, 'Cannot cancel booking for a past event');
    }

    // Update booking status
    await client.query(
      `UPDATE bookings 
       SET status = 'cancelled', updated_at = NOW() 
       WHERE id = $1`,
      [bookingId]
    );

    // Restore seats
    await client.query(
      `UPDATE events 
       SET available_seats = available_seats + $1, updated_at = NOW() 
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    // Fetch updated booking to return
    const updatedRes = await client.query(
      'SELECT id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at FROM bookings WHERE id = $1',
      [bookingId]
    );

   
    await client.query('COMMIT');

    return updatedRes.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};