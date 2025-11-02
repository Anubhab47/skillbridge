import express from 'express';
import { 
  getMyChats, 
  getChatByApplication, 
  sendMessage, 
  markMessagesAsRead,
  updateTypingStatus
} from './chat.controller';
import { authenticate } from '../../../middleware/auth';
import { body } from 'express-validator';
import { validateRequest } from '../../../middleware/express-validation';

const router = express.Router();

// Validation middleware
const validateMessage = [
  body('content')
    .trim()
    .notEmpty().withMessage('Message content is required')
    .isLength({ max: 1000 }).withMessage('Message cannot exceed 1000 characters'),
  validateRequest
];

const validateTyping = [
  body('isTyping')
    .isBoolean().withMessage('isTyping must be a boolean value'),
  validateRequest
];

// Get all chats for current user
router.get('/', authenticate, getMyChats);

// Get chat by application ID
router.get('/application/:applicationId', authenticate, getChatByApplication);

// Send message in chat
router.post(
  '/application/:applicationId/message', 
  authenticate, 
  validateMessage,
  sendMessage
);

// Mark messages as read
router.put('/application/:applicationId/read', authenticate, markMessagesAsRead);

// Update typing status
router.post(
  '/application/:applicationId/typing',
  authenticate,
  validateTyping,
  updateTypingStatus
);

export default router;
