/**
 * User controller - Protected user operations
 */
import { getBalance } from '../models/User.js';

/**
 * GET /api/users/balance
 * Get current user balance (protected)
 */
export async function getBalanceHandler(req, res) {
  try {
    const userId = req.user.userId;

    const result = await getBalance(userId);
    if (!result) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json({
      name: result.name,
      balance: parseFloat(result.balance),
    });
  } catch (error) {
    console.error('Get balance error:', error);
    return res.status(500).json({ message: 'Server error. Please try again later.' });
  }
}
