import { Request, Response } from 'express';
import { MessageService } from './message.service';
import Message from '../../../models/Message';

let io: any = null;

export const setSocketIO = (socketIO: any) => {
  io = socketIO;
};

export const getMyMessages = async (req: Request, res: Response) => {
  try {
    console.log('Getting messages from database');
    
    // Get messages from database
    const messages = await Message.find()
      .sort({ timestamp: -1, createdAt: -1 })
      .lean()
      .exec();

    console.log('Found messages:', messages.length);

    return res.status(200).json({
      success: true,
      message: 'Messages retrieved successfully',
      data: messages
    });
  } catch (error: any) {
    console.error('Error getting messages:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'Server error' 
    });
  }
};

export const getUnreadCount = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const count = await Message.countDocuments({
      recipient_id: userId,
      is_read: false
    });

    return res.status(200).json({
      success: true,
      count
    });
  } catch (error: any) {
    console.error('Error getting unread count:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'Server error' 
    });
  }
};

export const markAsRead = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const message = await MessageService.markAsRead(id);

    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    // Update unread count for real-time notifications
    const unreadCount = await Message.countDocuments({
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
  } catch (error: any) {
    console.error('Error marking message as read:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'Server error' 
    });
  }
};

export const markAllAsRead = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    await MessageService.markAllAsRead(userId);

    // Update unread count for real-time notifications
    if (io) {
      io.to(`user:${userId}`).emit('unread-count', { count: 0 });
    }

    return res.status(200).json({
      success: true,
      message: 'All messages marked as read'
    });
  } catch (error: any) {
    console.error('Error marking all messages as read:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'Server error' 
    });
  }
};

// Send new message
export const sendMessage = async (req: Request, res: Response) => {
  try {
    const senderId = (req as any).user?.userId;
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

    const message = await MessageService.sendMessage({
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
  } catch (error: any) {
    console.error('Error sending message:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'Server error' 
    });
  }
};

// Delete message
export const deleteMessage = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const message = await Message.findOneAndDelete({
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
  } catch (error: any) {
    console.error('Error deleting message:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'Server error' 
    });
  }
};

// Create message (system/auto-generated)
export const createMessage = async (
  recipientId: string,
  senderId: string | null,
  subject: string,
  content: string,
  messageType: 'application_accepted' | 'application_rejected' | 'custom' = 'custom',
  applicationId?: string
) => {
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

    const message = await MessageService.sendMessage(messageData);
    
    // Emit real-time message to recipient via Socket.io
    if (io) {
      io.to(`user:${recipientId}`).emit('new-message', {
        success: true,
        data: message
      });
      
      // Also emit unread count update
      const unreadCount = await Message.countDocuments({
        recipient_id: recipientId,
        is_read: false
      });
      
      io.to(`user:${recipientId}`).emit('unread-count', {
        count: unreadCount
      });
    }
    
    return message;
  } catch (error: any) {
    console.error('Error creating message:', error);
    throw new Error(`Failed to create message: ${error.message}`);
  }
};
