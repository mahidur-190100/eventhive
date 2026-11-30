import bcrypt from "bcryptjs";
import { AppError } from "../../utils/AppError";
import pool from "../../db";
import type { SignupInput } from "./auth.types";
import { login } from "./auth.login.service";



 const signup = async (data: SignupInput) => {
  const { name, email, password } = data;
  const role = data.role ?? 'attendee';

 // validation 
  const errors: { field: string; message: string }[] = [];

  if (!name || typeof name !== 'string' || name.trim() === '') {
    errors.push({ field: 'name', message: 'Name is required' });
  }
  if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push({ field: 'email', message: 'Valid email is required' });
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push({
      field: 'password',
      message: 'Password must be at least 6 characters',
    });
  }
  if (role !== 'attendee' && role !== 'organizer') {
    errors.push({
      field: 'role',
      message: 'Role must be attendee or organizer',
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'Validation Error', errors);
  }

  // duplicate emial check
  const existing = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [email]
  );
  if (existing.rows.length > 0) {
    throw new AppError(409, 'Email already registered');
  }

  // hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // insert in db
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name.trim(), email, hashedPassword, role]
  );

  return result.rows[0];
}

export const  authService = {
    signup,
    login,
}