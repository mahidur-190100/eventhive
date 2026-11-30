import pool from '../../db';
import { AppError } from '../../utils/AppError';

export const deleteEvent = async (id: number, userId: number) => {
  // Event exists
  const existing = await pool.query(
    'SELECT id, organizer_id FROM events WHERE id = $1',
    [id]
  );
  if (existing.rows.length === 0) {
    throw new AppError(404, 'Event not found');
  }

  const event = existing.rows[0];

  if (event.organizer_id !== userId) {
    throw new AppError(403, 'Forbidden');
  }

  //booking check
  const confirmed = await pool.query(
    `SELECT COUNT(*) AS count FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [id]
  );
  const confirmedCount = Number(confirmed.rows[0].count);
  if (confirmedCount > 0) {
    throw new AppError(
      400,
      'Cannot delete event with confirmed bookings'
    );
  }

  // delete
  await pool.query('DELETE FROM events WHERE id = $1', [id]);

  return null;
};