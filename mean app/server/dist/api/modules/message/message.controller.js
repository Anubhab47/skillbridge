"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMessage = exports.deleteMessage = exports.sendMessage = exports.markAllAsRead = exports.markAsRead = exports.getUnreadCount = exports.getMyMessages = exports.setSocketIO = void 0;
const message_service_1 = require("./message.service");
const Message_1 = __importDefault(require("../../../models/Message"));
let io = null;
const setSocketIO = (socketIO) => {
    io = socketIO;
};
exports.setSocketIO = setSocketIO;
const getMyMessages = async (req, res) => {
    try {
        console.log('Getting messages from database');
        // Get messages from database
        const messages = await Message_1.default.find()
            .sort({ timestamp: -1, createdAt: -1 })
            .lean()
            .exec();
        console.log('Found messages:', messages.length);
        return res.status(200).json({
            success: true,
            message: 'Messages retrieved successfully',
            data: messages
        });
    }
    catch (error) {
        console.error('Error getting messages:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};
exports.getMyMessages = getMyMessages;
const getUnreadCount = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }
        const count = await Message_1.default.countDocuments({
            recipient_id: userId,
            is_read: false
        });
        return res.status(200).json({
            success: true,
            count
        });
    }
    catch (error) {
        console.error('Error getting unread count:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};
exports.getUnreadCount = getUnreadCount;
const markAsRead = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }
        const message = await message_service_1.MessageService.markAsRead(id);
        if (!message) {
            return res.status(404).json({ success: false, message: 'Message not found' });
        }
        // Update unread count for real-time notifications
        const unreadCount = await Message_1.default.countDocuments({
            recipient_id: userId,
            is_read: false
        });
        if (io) {
            io.to(`user:${userId}`).emit('unread-count', { count: unreadCount });
        }
        return res.status(200).json({
            success: true,
            message: 'Message marked as read',
            data: message
        });
    }
    catch (error) {
        console.error('Error marking message as read:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};
exports.markAsRead = markAsRead;
const markAllAsRead = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }
        await message_service_1.MessageService.markAllAsRead(userId);
        // Update unread count for real-time notifications
        if (io) {
            io.to(`user:${userId}`).emit('unread-count', { count: 0 });
        }
        return res.status(200).json({
            success: true,
            message: 'All messages marked as read'
        });
    }
    catch (error) {
        console.error('Error marking all messages as read:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};
exports.markAllAsRead = markAllAsRead;
// Send new message
const sendMessage = async (req, res) => {
    try {
        const senderId = req.user?.userId;
        const { recipientId, subject, content, messageType, applicationId } = req.body;
        if (!senderId) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }
        if (!recipientId || !content) {
            return res.status(400).json({
                success: false,
                message: 'Recipient ID and content are required'
            });
        }
        const message = await message_service_1.MessageService.sendMessage({
            sender_id: senderId,
            recipient_id: recipientId,
            subject,
            content,
            message_type: messageType,
            application_id: applicationId
        });
        // Emit real-time message to recipient
        if (io) {
            io.to(`user:${recipientId}`).emit('new-message', {
                success: true,
                data: message
            });
        }
        return res.status(201).json({
            success: true,
            message: 'Message sent successfully',
            data: message
        });
    }
    catch (error) {
        console.error('Error sending message:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};
exports.sendMessage = sendMessage;
// Delete message
const deleteMessage = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }
        const message = await Message_1.default.findOneAndDelete({
            _id: id,
            recipient_id: userId
        });
        if (!message) {
            return res.status(404).json({ success: false, message: 'Message not found' });
        }
        return res.status(200).json({
            success: true,
            message: 'Message deleted successfully'
        });
    }
    catch (error) {
        console.error('Error deleting message:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};
exports.deleteMessage = deleteMessage;
// Create message (system/auto-generated)
const createMessage = async (recipientId, senderId, subject, content, messageType = 'custom', applicationId) => {
    try {
        // Create a new message using the message service
        const messageData = {
            recipient_id: recipientId,
            sender_id: senderId || undefined,
            subject,
            content,
            message_type: messageType,
            application_id: applicationId
        };
        const message = await message_service_1.MessageService.sendMessage(messageData);
        // Emit real-time message to recipient via Socket.io
        if (io) {
            io.to(`user:${recipientId}`).emit('new-message', {
                success: true,
                data: message
            });
            // Also emit unread count update
            const unreadCount = await Message_1.default.countDocuments({
                recipient_id: recipientId,
                is_read: false
            });
            io.to(`user:${recipientId}`).emit('unread-count', {
                count: unreadCount
            });
        }
        return message;
    }
    catch (error) {
        console.error('Error creating message:', error);
        throw new Error(`Failed to create message: ${error.message}`);
    }
};
exports.createMessage = createMessage;
