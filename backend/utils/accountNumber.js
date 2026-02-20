/**
 * Generate unique 10-digit account number
 */
import { supabase } from '../config/database.js';

export function generateAccountNumber() {
  const min = 1000000000;
  const max = 9999999999;
  return String(Math.floor(Math.random() * (max - min + 1)) + min);
}

export async function generateUniqueAccountNumber() {
  for (let i = 0; i < 10; i++) {
    const accNum = generateAccountNumber();
    const { data } = await supabase
      .from('users')
      .select('id')
      .eq('account_number', accNum)
      .maybeSingle();
    if (!data) return accNum;
  }
  throw new Error('Unable to generate unique account number');
}
