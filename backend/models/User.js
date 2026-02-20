/**
 * User model - Database operations for users table
 * Uses Supabase (Lovable Cloud PostgreSQL) with parameterized queries
 */
import { supabase } from '../config/database.js';

const TABLE_NAME = 'users';

/**
 * Find user by email
 */
export async function findByEmail(email) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('id, name, email, account_number, password, balance, created_at, updated_at')
    .eq('email', email)
    .maybeSingle();

  if (error) throw error;
  return data;
}

/**
 * Find user by ID (excludes password)
 */
export async function findById(id) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('id, name, email, account_number, balance, created_at, updated_at')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

/**
 * Create new user
 */
export async function create(userData) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([userData])
    .select('id, name, email, account_number, balance, created_at, updated_at')
    .single();

  if (error) throw error;
  return data;
}

/**
 * Find user by account number
 */
export async function findByAccountNumber(accountNumber) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('id, name, email, account_number, balance')
    .eq('account_number', String(accountNumber).trim())
    .maybeSingle();

  if (error) throw error;
  return data;
}

/**
 * Update user balance
 */
export async function updateBalance(userId, newBalance) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update({ balance: newBalance, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select('balance')
    .single();

  if (error) throw error;
  return data;
}

/**
 * Get user balance by ID
 */
export async function getBalance(userId) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('balance, name, account_number')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data;
}
