/**
 * Transaction model - Transfer history
 */
import { supabase } from '../config/database.js';

const TABLE_NAME = 'transactions';

/**
 * Create transfer transaction
 */
export async function create(senderId, recipientId, amount) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([{ sender_id: senderId, recipient_id: recipientId, amount }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Get transaction history for user (as sender or recipient)
 */
export async function getHistory(userId) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('id, amount, sender_id, recipient_id, created_at')
    .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw error;
  return data || [];
}
