import { Request, Response } from 'express';
import { Chat } from './chat.model';
import mongoose from 'mongoose';

// Import io instance (will be set after server initialization)
let io: any = null;

export const setSocketIOForChat = (socketIO: any) => {
  io = socketIO;
};

// Get all chats for current user
export const getMyChats = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    // Find chats based on role
    const query = userRole === 'volunteer' 
      ? { volunteer_id: userId }
      : { ngo_id: userId };

    const chats = await Chat.find(query)
      .populate('volunteer_id', 'name email')
      .populate('ngo_id', 'name email')
      .populate('application_id')
      .populate({
        path: 'application_id',
        populate: {
          path: 'opportunity_id',
          select: 'title'
        }
      })
      .sort({ last_message_at: -1 });

    return res.status(200).json({
      success: true,
      message: 'Chats retrieved successfully',
      data: chats
    });
  } catch (error) {
    console.error('Error getting chats:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get single chat by application ID
export const getChatByApplication = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { applicationId } = req.params;

    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required. Please log in.' 
      });
    }

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid application ID format' 
      });
    }

    const chat = await Chat.findOne({ application_id: applicationId })
      .populate('volunteer_id', 'name email avatar')
      .populate('ngo_id', 'name email avatar')
      .populate({
        path: 'application_id',
        populate: {
          path: 'opportunity_id',
          select: 'title description organization_name'
        }
      });

    if (!chat) {
      return res.status(404).json({ 
        success: false, 
        message: 'Chat not found. The application may not exist or chat hasn\'t been initiated.' 
      });
    }

    // Verify user is part of this chat
    const isVolunteer = chat.volunteer_id._id.toString() === userId;
    const isNGO = chat.ngo_id._id.toString() === userId;

    if (!isVolunteer && !isNGO) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. You are not a participant in this chat.' 
      });
    }

    // Add last seen info
    const otherParticipant = isVolunteer ? chat.ngo_id : chat.volunteer_id;
    const unreadCount = chat.messages.filter(
      msg => msg.sender_id.toString() === otherParticipant._id.toString() && !msg.is_read
    ).length;

    return res.status(200).json({
      success: true,
      data: {
        ...chat.toObject(),
        unreadCount,
        participant_type: isVolunteer ? 'volunteer' : 'ngo'
      }
    });
  } catch (error: any) {
    console.error('Error getting chat:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'An error occurred while retrieving the chat.',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// Send message in chat
export const sendMessage = async (req: Request, res: Response) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = (req as any).user?.userId;
    const { applicationId } = req.params;
    const { content } = req.body;

    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required. Please log in.' 
      });
    }

    if (!content || content.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        message: 'Message content cannot be empty' 
      });
    }

    if (content.length > 1000) {
      return res.status(400).json({ 
        success: false, 
        message: 'Message content cannot exceed 1000 characters' 
      });
    }

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid application ID format' 
      });
    }

    // Find chat with session
    let chat = await Chat.findOne({ application_id: applicationId }).session(session);

    if (!chat) {
      await session.abortTransaction();
      return res.status(404).json({ 
        success: false, 
        message: 'Chat not found. The application must be accepted before starting a chat.' 
      });
    }

    // Verify user is part of this chat
    const isVolunteer = chat.volunteer_id.toString() === userId;
    const isNGO = chat.ngo_id.toString() === userId;

    if (!isVolunteer && !isNGO) {
      await session.abortTransaction();
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. You are not a participant in this chat.' 
      });
    }

    // Add message to chat
    const timestamp = new Date();
    chat.messages.push({
      sender_id: new mongoose.Types.ObjectId(userId),
      content: content.trim(),
      timestamp,
      is_read: false
    });

    chat.last_message_at = timestamp;
    await chat.save({ session });

    // Populate for response
    await chat.populate([
      { path: 'volunteer_id', select: 'name email avatar' },
      { path: 'ngo_id', select: 'name email avatar' }
    ]);

    // Get the newly added message
    const newMessage = chat.messages[chat.messages.length - 1];

    // Emit real-time message via Socket.io
    if (io) {
      const recipientId = isVolunteer ? chat.ngo_id._id.toString() : chat.volunteer_id._id.toString();
      const sender = isVolunteer ? chat.volunteer_id : chat.ngo_id;

      // Emit new message
      io.to(`user:${recipientId}`).emit('new-chat-message', {
        success: true,
        chatId: chat._id,
        applicationId: chat.application_id,
        message: newMessage,
        sender
      });

      // Emit typing stop (in case it was active)
      io.to(`user:${recipientId}`).emit('chat-typing', {
        chatId: chat._id,
        userId,
        isTyping: false
      });

      // Update unread count for recipient
      const unreadCount = chat.messages.filter(
        msg => msg.sender_id.toString() !== recipientId && !msg.is_read
      ).length;

      io.to(`user:${recipientId}`).emit('chat-unread-update', {
        chatId: chat._id,
        unreadCount
      });
    }

    await session.commitTransaction();

    return res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: {
        chatId: chat._id,
        message: newMessage,
        timestamp: timestamp.toISOString()
      }
    });
  } catch (error: any) {
    await session.abortTransaction();
    console.error('Error sending message:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'An error occurred while sending the message.',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  } finally {
    session.endSession();
  }
};

// Mark messages as read
export const markMessagesAsRead = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { applicationId } = req.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const chat = await Chat.findOne({ application_id: applicationId });

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    // Mark all messages from other user as read
    chat.messages.forEach((msg: any) => {
      if (msg.sender_id.toString() !== userId && !msg.is_read) {
        msg.is_read = true;
      }
    });

    await chat.save();

    return res.status(200).json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Handle typing indicator
export const updateTypingStatus = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { applicationId } = req.params;
    const { isTyping } = req.body;

    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required. Please log in.' 
      });
    }

    const chat = await Chat.findOne({ application_id: applicationId })
      .populate('volunteer_id', 'name')
      .populate('ngo_id', 'name');

    if (!chat) {
      return res.status(404).json({ 
        success: false, 
        message: 'Chat not found' 
      });
    }

    // Verify user is part of this chat
    const isVolunteer = chat.volunteer_id._id.toString() === userId;
    const isNGO = chat.ngo_id._id.toString() === userId;

    if (!isVolunteer && !isNGO) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    // Emit typing status to the other participant
    if (io) {
      const recipientId = isVolunteer ? chat.ngo_id._id.toString() : chat.volunteer_id._id.toString();
      
      // Get the populated name field safely
      const volunteerName = typeof chat.volunteer_id === 'object' ? (chat.volunteer_id as any).name : undefined;
      const ngoName = typeof chat.ngo_id === 'object' ? (chat.ngo_id as any).name : undefined;
      
      io.to(`user:${recipientId}`).emit('chat-typing', {
        chatId: chat._id,
        userId,
        isTyping,
        userName: isVolunteer ? volunteerName : ngoName
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Typing status updated'
    });
  } catch (error: any) {
    console.error('Error updating typing status:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'An error occurred while updating typing status' 
    });
  }
};

// Create chat when application is accepted (helper function)
export const createChatForApplication = async (
  applicationId: string,
  volunteerId: string,
  ngoId: string
) => {
  try {
    // Check if chat already exists
    const existingChat = await Chat.findOne({ application_id: applicationId });
    if (existingChat) {
      return existingChat;
    }

    const chat = new Chat({
      application_id: applicationId,
      volunteer_id: volunteerId,
      ngo_id: ngoId,
      messages: [],
      last_message_at: new Date()
    });

    await chat.save();
    return chat;
  } catch (error: any) {
    console.error('Error creating chat:', error);
    throw new Error(`Failed to create chat: ${error.message}`);
  }
};
