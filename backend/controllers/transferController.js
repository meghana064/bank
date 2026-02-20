/**
 * Transfer controller - Money transfer and transaction history
 */
import bcrypt from 'bcryptjs';
import { getBalance, findByAccountNumber, updateBalance, create } from '../models/User.js';
import * as Transaction from '../models/Transaction.js';

/**
 * POST /api/transfer - Transfer money to another account
 */
export async function transfer(req, res) {
  try {
    const { recipientName, recipientAccountNumber, amount } = req.body;
    const senderId = req.user.userId;

    if (!recipientName || !recipientAccountNumber || amount === undefined) {
      return res.status(400).json({
        message: 'Recipient name, account number, and amount are required.',
      });
    }

    const transferAmount = parseFloat(amount);
    if (isNaN(transferAmount) || transferAmount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0.' });
    }

    const sender = await getBalance(senderId);
    if (!sender) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const currentBalance = parseFloat(sender.balance);
    if (transferAmount > currentBalance) {
      return res.status(400).json({
        message: `Insufficient balance. Your available balance is ₹${currentBalance.toLocaleString('en-IN')}.`,
      });
    }

    const accNum = String(recipientAccountNumber).trim();
    if (!/^\d{10}$/.test(accNum)) {
      return res.status(400).json({
        message: 'Account number must be exactly 10 digits.',
      });
    }

    let recipient = await findByAccountNumber(accNum);
    if (!recipient) {
      try {
        const placeholderEmail = `transfer_${accNum}@pending.securebank`;
        const hashedPassword = await bcrypt.hash(`pending_${Date.now()}_${Math.random()}`, 10);
        recipient = await create({
          name: recipientName.trim(),
          email: placeholderEmail,
          password: hashedPassword,
          account_number: accNum,
          balance: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      } catch (err) {
        if (err?.code === '23505') {
          recipient = await findByAccountNumber(accNum);
        }
        if (!recipient) throw err;
      }
    }

    if (recipient.id === senderId) {
      return res.status(400).json({ message: 'Cannot transfer to your own account.' });
    }

    // Name match only for existing accounts (not auto-created)
    const rName = recipientName.trim().toLowerCase();
    const recName = recipient.name.toLowerCase();
    const isAutoCreated = recipient.email?.startsWith('transfer_');
    if (!isAutoCreated && !recName.includes(rName) && !rName.includes(recName)) {
      return res.status(400).json({
        message: 'Recipient name does not match the account. Please verify.',
      });
    }

    const newSenderBalance = currentBalance - transferAmount;
    const newRecipientBalance = parseFloat(recipient.balance) + transferAmount;

    await updateBalance(senderId, newSenderBalance);
    await updateBalance(recipient.id, newRecipientBalance);
    await Transaction.create(senderId, recipient.id, transferAmount);

    return res.status(200).json({
      message: 'Transfer successful.',
      newBalance: newSenderBalance,
      recipientName: recipient.name,
      amount: transferAmount,
    });
  } catch (error) {
    console.error('Transfer error:', error);
    return res.status(500).json({
      message: 'Transfer failed. Please try again.',
    });
  }
}

/**
 * GET /api/transfer/history - Get transaction history
 */
export async function getHistory(req, res) {
  try {
    const userId = req.user.userId;
    const transactions = await Transaction.getHistory(userId);

    const { findById } = await import('../models/User.js');
    const userIds = new Set();
    transactions.forEach((t) => {
      userIds.add(t.sender_id);
      userIds.add(t.recipient_id);
    });
    const userMap = {};
    for (const id of userIds) {
      const u = await findById(id);
      if (u) userMap[id] = u;
    }

    const history = transactions.map((t) => {
      const isSender = t.sender_id === userId;
      const otherId = isSender ? t.recipient_id : t.sender_id;
      const other = userMap[otherId];
      return {
        id: t.id,
        type: isSender ? 'debit' : 'credit',
        amount: parseFloat(t.amount),
        toFrom: other?.name || 'Unknown',
        accountNumber: other?.account_number,
        createdAt: t.created_at,
      };
    });

    return res.status(200).json({ history });
  } catch (error) {
    console.error('History error:', error);
    return res.status(500).json({ message: 'Failed to fetch transaction history.' });
  }
}
