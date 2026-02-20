/**
 * Transfer routes - Money transfer and history
 */
import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { transfer, getHistory } from '../controllers/transferController.js';

const router = express.Router();

router.post('/', authenticateToken, transfer);
router.get('/history', authenticateToken, getHistory);

export default router;
