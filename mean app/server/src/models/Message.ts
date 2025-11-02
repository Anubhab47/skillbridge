import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IMessage extends Document {
  _id: Types.ObjectId;
  sender_id: Types.ObjectId;
  recipient_id: Types.ObjectId;
  subject: string;
  content: string;
  message_type: 'application_accepted' | 'application_rejected' | 'custom';
  application_id?: Types.ObjectId;
  is_read: boolean;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>({
  sender_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Sender ID is required'],
    index: true
  },
  recipient_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Recipient ID is required'],
    index: true
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true,
    maxlength: [200, 'Subject cannot exceed 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    trim: true,
    maxlength: [1000, 'Message content cannot exceed 1000 characters']
  },
  message_type: {
    type: String,
    enum: ['application_accepted', 'application_rejected', 'custom'],
    default: 'custom'
  },
  application_id: {
    type: Schema.Types.ObjectId,
    ref: 'Application'
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  is_read: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});


messageSchema.index({ sender_id: 1, recipient_id: 1, timestamp: -1 });
messageSchema.index({ recipient_id: 1, is_read: 1, timestamp: -1 });


messageSchema.virtual('id').get(function(this: any) {
  return this._id.toHexString();
});


messageSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc: any, ret: any) {
    delete ret.__v;
    return ret;
  }
});

export default mongoose.models.Message || mongoose.model<IMessage>('Message', messageSchema);