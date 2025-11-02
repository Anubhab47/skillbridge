import { Router } from 'express';
import { authenticate } from '../../../middleware/auth';
import {
  getMyMessages,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteMessage,
  sendMessage
} from './message.controller';
import { validateMessageSend, validateMessageId } from './message.validation';

const router = Router();

// Get all messages for current user
router.get('/', getMyMessages);

// Get unread count
router.get('/unread/count', getUnreadCount);

// Send new message
router.post('/', validateMessageSend, sendMessage);

// Mark message as read
router.put('/:id/read', validateMessageId, markAsRead);

// Mark all as read
router.put('/read-all', markAllAsRead);

// Delete message
router.delete('/:id', validateMessageId, deleteMessage);

export default router;
