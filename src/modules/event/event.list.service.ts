import pool from "../../db";


export const getAllEvents = async (search?: string) => {
  let query: string;
  let values: string[] = [];

  if (search && search.trim() !== '') {
    query = `
      SELECT id, title, description, category, date, location,
             total_seats, available_seats, price, organizer_id,
             created_at, updated_at
      FROM events
      WHERE title ILIKE $1 OR description ILIKE $1
      ORDER BY created_at DESC
    `;
    values = [`%${search.trim()}%`];
  } else {
    query = `
      SELECT id, title, description, category, date, location,
             total_seats, available_seats, price, organizer_id,
             created_at, updated_at
      FROM events
      ORDER BY created_at DESC
    `;
  }

  const result = await pool.query(query, values);
  return result.rows;
};