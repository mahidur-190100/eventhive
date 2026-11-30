import pool from '../../db';

export const getUserBookings = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT 
       b.id, 
       b.event_id, 
       b.tickets_booked, 
       b.total_price, 
       b.status, 
       b.created_at,
       e.title AS event_title, 
       e.date AS event_date, 
       e.location AS event_location
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId]
  );

  const bookings = result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));

  return bookings;
};