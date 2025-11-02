"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageService = void 0;
const Message_1 = __importDefault(require("../../../models/Message"));
const mongoose_1 = require("mongoose");
class MessageService {
    static async create(data) {
        try {
            const messageData = {
                ...data,
                subject: data.subject || 'New Message',
                message_type: data.message_type || 'custom',
            };
            const message = new Message_1.default(messageData);
            await message.save();
            return message.populate([
                { path: 'sender_id', select: 'name email role' },
                { path: 'recipient_id', select: 'name email role' }
            ]);
        }
        catch (error) {
            throw new Error(`Failed to create message: ${error.message}`);
        }
    }
    static async sendMessage(data) {
        try {
            const messageData = {
                sender_id: data.sender_id ? new mongoose_1.Types.ObjectId(data.sender_id) : undefined,
                recipient_id: new mongoose_1.Types.ObjectId(data.recipient_id),
                subject: data.subject || 'New Message',
                content: data.content,
                message_type: data.message_type || 'custom',
                application_id: data.application_id ? new mongoose_1.Types.ObjectId(data.application_id) : undefined
            };
            return this.create(messageData);
        }
        catch (error) {
            throw new Error(`Failed to send message: ${error.message}`);
        }
    }
    static async markAsRead(messageId) {
        try {
            const message = await Message_1.default.findByIdAndUpdate(messageId, { is_read: true }, { new: true }).populate('sender_id', 'name email role');
            if (!message) {
                throw new Error('Message not found');
            }
            return message;
        }
        catch (error) {
            throw new Error(`Failed to mark message as read: ${error.message}`);
        }
    }
    static async markAllAsRead(recipientId) {
        try {
            const result = await Message_1.default.updateMany({ recipient_id: recipientId, is_read: false }, { is_read: true });
            if (!result.acknowledged) {
                throw new Error('Failed to update messages');
            }
        }
        catch (error) {
            throw new Error(`Failed to mark all messages as read: ${error.message}`);
        }
    }
    static async getMessageById(messageId) {
        try {
            const message = await Message_1.default.findById(messageId)
                .populate('sender_id', 'name email role')
                .populate('recipient_id', 'name email role');
            if (!message) {
                throw new Error('Message not found');
            }
            return message;
        }
        catch (error) {
            throw new Error(`Failed to get message: ${error.message}`);
        }
    }
    static async getMessagesByRecipient(recipientId) {
        try {
            return await Message_1.default.find({ recipient_id: recipientId })
                .populate('sender_id', 'name email role')
                .sort({ createdAt: -1 }); // Changed from timestamp to createdAt
        }
        catch (error) {
            throw new Error(`Failed to get messages: ${error.message}`);
        }
    }
}
exports.MessageService = MessageService;
