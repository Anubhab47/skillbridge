"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const message_controller_1 = require("./message.controller");
const message_validation_1 = require("./message.validation");
const router = (0, express_1.Router)();
// Get all messages for current user
router.get('/', message_controller_1.getMyMessages);
// Get unread count
router.get('/unread/count', message_controller_1.getUnreadCount);
// Send new message
router.post('/', message_validation_1.validateMessageSend, message_controller_1.sendMessage);
// Mark message as read
router.put('/:id/read', message_validation_1.validateMessageId, message_controller_1.markAsRead);
// Mark all as read
router.put('/read-all', message_controller_1.markAllAsRead);
// Delete message
router.delete('/:id', message_validation_1.validateMessageId, message_controller_1.deleteMessage);
exports.default = router;
