import bcrypt from "bcryptjs";

import { AppError } from "../../utils/AppError";
import type { LoginInput } from "./auth.types";
import jwt from "jsonwebtoken";
import config from "../../config";
import pool from "../../db";


export const login = async (data: LoginInput) => {
  const { email, password } = data;

  // validation
  const errors: { field: string; message: string }[] = [];

  if (!email || typeof email !== 'string') {
    errors.push({ field: 'email', message: 'Email is required' });
  }
  if (!password || typeof password !== 'string') {
    errors.push({ field: 'password', message: 'Password is required' });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'Validation Error', errors);
  }

  //find uder 
  const result = await pool.query(
    'SELECT id, name, email, password, role FROM users WHERE email = $1',
    [email]
  );

  if (result.rows.length === 0) {
    throw new AppError(401, 'Invalid email or password');
  }

  const user = result.rows[0];

  // compare password 
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError(401, 'Invalid email or password');
  }

  // jwt
  const token = jwt.sign(
    { id: user.id, role: user.role },
    config.jwt_secret,
    { expiresIn: config.jwt_expires_in as any }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};