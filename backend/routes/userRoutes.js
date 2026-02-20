/**
 * User routes - Protected endpoints
 */
import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { getBalanceHandler } from '../controllers/userController.js';

const router = express.Router();

// All user routes require authentication
router.get('/balance', authenticateToken, getBalanceHandler);

export default router;
