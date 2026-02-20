/**
 * Database health check - verify Supabase connection and schema
 */
import { supabase } from '../config/database.js';

export async function checkDatabaseHealth() {
  const result = { ok: false, error: null, details: null };
  try {
    // Test 1: Can we reach Supabase?
    const { data, error } = await supabase.from('users').select('id').limit(1);

    if (error) {
      result.error = error.message;
      result.details = error.code || error.details;
      if (error.code === '42P01' || error.message?.includes('does not exist')) {
        result.details = 'Run database/schema.sql in Supabase SQL Editor';
      } else if (error.code === '42703' || error.message?.includes('account_number')) {
        result.details = 'Run database/migration_transfer.sql in Supabase SQL Editor';
      }
      return result;
    }

    result.ok = true;
    return result;
  } catch (err) {
    result.error = err?.message || String(err);
    result.details = err?.code;
    return result;
  }
}
