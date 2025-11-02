"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const chat_controller_1 = require("./chat.controller");
const auth_1 = require("../../../middleware/auth");
const express_validator_1 = require("express-validator");
const express_validation_1 = require("../../../middleware/express-validation");
const router = express_1.default.Router();
// Validation middleware
const validateMessage = [
    (0, express_validator_1.body)('content')
        .trim()
        .notEmpty().withMessage('Message content is required')
        .isLength({ max: 1000 }).withMessage('Message cannot exceed 1000 characters'),
    express_validation_1.validateRequest
];
const validateTyping = [
    (0, express_validator_1.body)('isTyping')
        .isBoolean().withMessage('isTyping must be a boolean value'),
    express_validation_1.validateRequest
];
// Get all chats for current user
router.get('/', auth_1.authenticate, chat_controller_1.getMyChats);
// Get chat by application ID
router.get('/application/:applicationId', auth_1.authenticate, chat_controller_1.getChatByApplication);
// Send message in chat
router.post('/application/:applicationId/message', auth_1.authenticate, validateMessage, chat_controller_1.sendMessage);
// Mark messages as read
router.put('/application/:applicationId/read', auth_1.authenticate, chat_controller_1.markMessagesAsRead);
// Update typing status
router.post('/application/:applicationId/typing', auth_1.authenticate, validateTyping, chat_controller_1.updateTypingStatus);
exports.default = router;
