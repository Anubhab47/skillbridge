import { Schema, model, Document } from 'mongoose';

export interface IOpportunity extends Document {
  title: string;
  description: string;
  requirements: string[];
  organization: string;
  location: string;
  startDate: Date;
  endDate: Date;
  status: 'open' | 'closed';
  createdAt: Date;
  updatedAt: Date;
}

const opportunitySchema = new Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  requirements: [{
    type: String,
    trim: true
  }],
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Organization is required']
  },
  location: {
    type: String,
    required: [true, 'Location is required']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  status: {
    type: String,
    enum: ['open', 'closed'],
    default: 'open'
  }
}, {
  timestamps: true
});

export default model<IOpportunity>('Opportunity', opportunitySchema);