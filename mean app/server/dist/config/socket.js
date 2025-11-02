"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocketService = void 0;
const socket_io_1 = require("socket.io");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = __importDefault(require("../models/User"));
const message_service_1 = require("../api/modules/message/message.service");
class SocketService {
    constructor(server) {
        this.userSockets = new Map(); // userId -> socketIds[]
        this.io = new socket_io_1.Server(server, {
            cors: {
                origin: ['http://localhost:4200', 'http://localhost:64291', 'http://localhost:64106'],
                methods: ['GET', 'POST'],
                credentials: true
            }
        });
        this.setupMiddleware();
        this.setupEventHandlers();
    }
    setupMiddleware() {
        // Bypass authentication for testing
        this.io.use(async (socket, next) => {
            try {
                const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
                if (!token) {
                    console.log('No authentication token provided');
                    next(new Error('Authentication token required'));
                    return;
                }
                const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
                const user = await User_1.default.findById(decoded.userId);
                if (!user) {
                    next(new Error('User not found'));
                    return;
                }
                socket.userId = decoded.userId;
                socket.user = user;
                next();
            }
            catch (error) {
                console.error('Socket authentication error:', error);
                next(new Error('Authentication failed'));
            }
        });
    }
    setupEventHandlers() {
        this.io.on('connection', (socket) => {
            console.log(`User ${socket.userId} connected with socket ${socket.id}`);
            // Add socket to user's socket list
            this.addUserSocket(socket.userId, socket.id);
            // Join user to their personal room for direct messaging
            socket.join(`user:${socket.userId}`);
            socket.on('send_message', async (data) => {
                try {
                    await this.handleSendMessage(socket, data);
                }
                catch (error) {
                    console.error('Error handling send_message:', error);
                    socket.emit('error', { message: 'Failed to send message' });
                }
            });
            socket.on('join_conversation', (data) => {
                try {
                    this.handleJoinConversation(socket, data);
                }
                catch (error) {
                    console.error('Error handling join_conversation:', error);
                    socket.emit('error', { message: 'Failed to join conversation' });
                }
            });
            socket.on('leave_conversation', (data) => {
                try {
                    this.handleLeaveConversation(socket, data);
                }
                catch (error) {
                    console.error('Error handling leave_conversation:', error);
                }
            });
            socket.on('typing_start', (data) => {
                try {
                    this.handleTypingStart(socket, data);
                }
                catch (error) {
                    console.error('Error handling typing_start:', error);
                }
            });
            socket.on('typing_stop', (data) => {
                try {
                    this.handleTypingStop(socket, data);
                }
                catch (error) {
                    console.error('Error handling typing_stop:', error);
                }
            });
            socket.on('mark_as_read', async (data) => {
                try {
                    await this.handleMarkAsRead(socket, data);
                }
                catch (error) {
                    console.error('Error handling mark_as_read:', error);
                    socket.emit('error', { message: 'Failed to mark message as read' });
                }
            });
            socket.on('user_online', () => {
                try {
                    this.handleUserOnline(socket);
                }
                catch (error) {
                    console.error('Error handling user_online:', error);
                }
            });
            socket.on('disconnect', () => {
                console.log(`User ${socket.userId} disconnected from socket ${socket.id}`);
                this.removeUserSocket(socket.userId, socket.id);
                this.handleUserOffline(socket);
            });
        });
    }
    async handleSendMessage(socket, data) {
        const { receiver_id, content } = data;
        if (!receiver_id || !content) {
            socket.emit('error', { message: 'Receiver ID and content are required' });
            return;
        }
        if (!content.trim()) {
            socket.emit('error', { message: 'Message content cannot be empty' });
            return;
        }
        if (socket.userId === receiver_id) {
            socket.emit('error', { message: 'Cannot send message to yourself' });
            return;
        }
        try {
            const message = await message_service_1.MessageService.sendMessage({
                sender_id: socket.userId,
                recipient_id: receiver_id,
                content: content.trim()
            });
            socket.emit('message_sent', {
                success: true,
                message
            });
            socket.to(`user:${receiver_id}`).emit('new_message', {
                message
            });
            const conversationRoom = this.getConversationRoom(socket.userId, receiver_id);
            socket.to(conversationRoom).emit('conversation_message', {
                message
            });
        }
        catch (error) {
            console.error('Error sending message:', error);
            socket.emit('error', {
                message: error.message || 'Failed to send message'
            });
        }
    }
    handleJoinConversation(socket, data) {
        const { otherUserId } = data;
        if (!otherUserId) {
            socket.emit('error', { message: 'Other user ID is required' });
            return;
        }
        if (socket.userId === otherUserId) {
            socket.emit('error', { message: 'Cannot join conversation with yourself' });
            return;
        }
        const conversationRoom = this.getConversationRoom(socket.userId, otherUserId);
        socket.join(conversationRoom);
        socket.emit('conversation_joined', {
            conversationRoom,
            otherUserId
        });
        // Notify other user that someone joined the conversation
        socket.to(`user:${otherUserId}`).emit('user_joined_conversation', {
            userId: socket.userId,
            conversationRoom
        });
    }
    handleLeaveConversation(socket, data) {
        const { otherUserId } = data;
        if (!otherUserId) {
            return;
        }
        const conversationRoom = this.getConversationRoom(socket.userId, otherUserId);
        socket.leave(conversationRoom);
        socket.emit('conversation_left', {
            conversationRoom,
            otherUserId
        });
        // Notify other user that someone left the conversation
        socket.to(`user:${otherUserId}`).emit('user_left_conversation', {
            userId: socket.userId,
            conversationRoom
        });
    }
    handleTypingStart(socket, data) {
        const { otherUserId } = data;
        if (!otherUserId || socket.userId === otherUserId) {
            return;
        }
        // Notify the other user that current user is typing
        socket.to(`user:${otherUserId}`).emit('user_typing', {
            userId: socket.userId,
            username: socket.user?.username,
            isTyping: true
        });
    }
    handleTypingStop(socket, data) {
        const { otherUserId } = data;
        if (!otherUserId || socket.userId === otherUserId) {
            return;
        }
        // Notify the other user that current user stopped typing
        socket.to(`user:${otherUserId}`).emit('user_typing', {
            userId: socket.userId,
            username: socket.user?.username,
            isTyping: false
        });
    }
    async handleMarkAsRead(socket, data) {
        const { messageId } = data;
        if (!messageId) {
            socket.emit('error', { message: 'Message ID is required' });
            return;
        }
        try {
            const message = await message_service_1.MessageService.markAsRead(messageId);
            if (!message) {
                socket.emit('error', { message: 'Message not found or already read' });
                return;
            }
            // Confirm to the user
            socket.emit('message_read', {
                messageId,
                success: true
            });
            // Notify the sender that their message was read
            socket.to(`user:${message.sender_id}`).emit('message_read_by_receiver', {
                messageId,
                readBy: socket.userId
            });
        }
        catch (error) {
            console.error('Error marking message as read:', error);
            socket.emit('error', {
                message: error.message || 'Failed to mark message as read'
            });
        }
    }
    handleUserOnline(socket) {
        // Broadcast to all other users that this user is online
        socket.broadcast.emit('user_online', {
            userId: socket.userId,
            username: socket.user?.username
        });
    }
    handleUserOffline(socket) {
        // Check if user has other active connections
        const userSocketIds = this.userSockets.get(socket.userId) || [];
        if (userSocketIds.length === 0) {
            // User is completely offline, broadcast to all other users
            socket.broadcast.emit('user_offline', {
                userId: socket.userId,
                username: socket.user?.username
            });
        }
    }
    getConversationRoom(userId1, userId2) {
        // Create a consistent room name regardless of user order
        const sortedIds = [userId1, userId2].sort();
        return `conversation:${sortedIds[0]}:${sortedIds[1]}`;
    }
    addUserSocket(userId, socketId) {
        const socketIds = this.userSockets.get(userId) || [];
        socketIds.push(socketId);
        this.userSockets.set(userId, socketIds);
    }
    removeUserSocket(userId, socketId) {
        const socketIds = this.userSockets.get(userId) || [];
        const updatedSocketIds = socketIds.filter(id => id !== socketId);
        if (updatedSocketIds.length === 0) {
            this.userSockets.delete(userId);
        }
        else {
            this.userSockets.set(userId, updatedSocketIds);
        }
    }
    // Public method to send message to specific user (can be called from REST API)
    sendToUser(userId, event, data) {
        this.io.to(`user:${userId}`).emit(event, data);
    }
    // Public method to get online users
    getOnlineUsers() {
        return Array.from(this.userSockets.keys());
    }
    // Public method to check if user is online
    isUserOnline(userId) {
        return this.userSockets.has(userId);
    }
}
exports.SocketService = SocketService;
