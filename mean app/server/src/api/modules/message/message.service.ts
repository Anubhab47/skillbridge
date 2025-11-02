import Message, { IMessage } from '../../../models/Message';
import { Types } from 'mongoose';

export class MessageService {
  static async create(data: Partial<IMessage>): Promise<IMessage> {
    try {
      const messageData = {
        ...data,
        subject: data.subject || 'New Message',
        message_type: data.message_type || 'custom',
      };
      
      const message = new Message(messageData);
      await message.save();
      
      return message.populate([
        { path: 'sender_id', select: 'name email role' },
        { path: 'recipient_id', select: 'name email role' }
      ]);
    } catch (error: any) {
      throw new Error(`Failed to create message: ${error.message}`);
    }
  }

  static async sendMessage(data: { 
    sender_id?: string | null; 
    recipient_id: string; 
    subject?: string; 
    content: string; 
    message_type?: 'application_accepted' | 'application_rejected' | 'custom'; 
    application_id?: string 
  }): Promise<IMessage> {
    try {
      const messageData = {
        sender_id: data.sender_id ? new Types.ObjectId(data.sender_id) : undefined,
        recipient_id: new Types.ObjectId(data.recipient_id),
        subject: data.subject || 'New Message',
        content: data.content,
        message_type: data.message_type || 'custom',
        application_id: data.application_id ? new Types.ObjectId(data.application_id) : undefined
      };
      return this.create(messageData);
    } catch (error: any) {
      throw new Error(`Failed to send message: ${error.message}`);
    }
  }

  static async markAsRead(messageId: string): Promise<IMessage | null> {
    try {
      const message = await Message.findByIdAndUpdate(
        messageId,
        { is_read: true },
        { new: true }
      ).populate('sender_id', 'name email role');
      
      if (!message) {
        throw new Error('Message not found');
      }
      
      return message;
    } catch (error: any) {
      throw new Error(`Failed to mark message as read: ${error.message}`);
    }
  }

  static async markAllAsRead(recipientId: string): Promise<void> {
    try {
      const result = await Message.updateMany(
        { recipient_id: recipientId, is_read: false },
        { is_read: true }
      );
      
      if (!result.acknowledged) {
        throw new Error('Failed to update messages');
      }
    } catch (error: any) {
      throw new Error(`Failed to mark all messages as read: ${error.message}`);
    }
  }

  static async getMessageById(messageId: string): Promise<IMessage | null> {
    try {
      const message = await Message.findById(messageId)
        .populate('sender_id', 'name email role')
        .populate('recipient_id', 'name email role');
      
      if (!message) {
        throw new Error('Message not found');
      }
      
      return message;
    } catch (error: any) {
      throw new Error(`Failed to get message: ${error.message}`);
    }
  }
  
  static async getMessagesByRecipient(recipientId: string): Promise<IMessage[]> {
    try {
      return await Message.find({ recipient_id: recipientId })
        .populate('sender_id', 'name email role')
        .sort({ createdAt: -1 }); // Changed from timestamp to createdAt
    } catch (error: any) {
      throw new Error(`Failed to get messages: ${error.message}`);
    }
  }
}