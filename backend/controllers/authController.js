/**
 * Authentication controller - Registration and Login
 */
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findByEmail, create } from '../models/User.js';
import { isValidEmail, isValidPassword } from '../utils/validators.js';
import { generateUniqueAccountNumber } from '../utils/accountNumber.js';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = '1h';
const SALT_ROUNDS = 10;

/**
 * POST /api/auth/register
 * Register new customer
 */
export async function register(req, res) {
  try {
    const { name, email, password, initialBalance } = req.body;

    // Validate required fields
    if (!name || !email || !password || initialBalance === undefined) {
      return res.status(400).json({
        message: 'Customer Name, Email, Password, and Initial Bank Balance are required.',
      });
    }

    // Validate email format
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format.' });
    }

    // Validate strong password
    if (!isValidPassword(password)) {
      return res.status(400).json({
        message:
          'Password must be at least 8 characters with uppercase, lowercase, number, and special character.',
      });
    }

    // Validate initial balance
    const balance = parseFloat(initialBalance);
    if (isNaN(balance) || balance < 0) {
      return res.status(400).json({
        message: 'Initial Bank Balance must be a number >= 0.',
      });
    }

    // Check email uniqueness
    const existingUser = await findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ message: 'Email already registered.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // Generate unique account number
    const accountNumber = await generateUniqueAccountNumber();

    // Create user
    const userData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      account_number: accountNumber,
      balance,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await create(userData);

    return res.status(201).json({
      message: 'Registration successful. Please login.',
      accountNumber,
    });
  } catch (error) {
    const msg = error?.message || String(error);
    const pgCode = error?.code;
    const supabaseMsg = error?.error_description || error?.details;

    console.error('Registration error:', msg, pgCode || '', supabaseMsg || '');

    if (pgCode === '23505') {
      return res.status(409).json({ message: 'Email already registered.' });
    }
    if (pgCode === '42P01' || msg.includes('does not exist') || msg.includes('relation')) {
      return res.status(500).json({
        message:
          'Database tables missing. Please run database/schema.sql in Supabase SQL Editor.',
      });
    }
    if (pgCode === '42703' || msg.includes('column') || msg.includes('account_number')) {
      return res.status(500).json({
        message:
          'Database schema outdated. Please run database/migration_transfer.sql in Supabase SQL Editor.',
      });
    }
    if (msg.includes('JWT') || msg.includes('invalid') || msg.includes('API key')) {
      return res.status(500).json({
        message:
          'Invalid Supabase credentials. Check SUPABASE_URL and SUPABASE_SERVICE_KEY in .env',
      });
    }
    if (msg.includes('fetch') || msg.includes('ECONNREFUSED') || msg.includes('network')) {
      return res.status(500).json({
        message: 'Cannot reach database. Check your internet connection and Supabase URL.',
      });
    }
    return res.status(500).json({
      message:
        supabaseMsg ||
        'Registration failed. Check backend console for details and ensure database is set up.',
    });
  }
}

/**
 * POST /api/auth/login
 * Login and return JWT
 */
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // Find user (includes password for comparison)
    const user = await findByEmail(email.trim().toLowerCase());
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // Generate JWT (expires in 1 hour)
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        account_number: user.account_number,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Server error. Please try again later.' });
  }
}
