import { Document, Types } from 'mongoose';
import { IApplication } from '../applications/applications.model';
import { IUser } from '../../../models/User';
import { IOpportunity } from '../opportunity/opportunity.model';

export interface PopulatedApplication {
  _id: Types.ObjectId;
  user: Pick<IUser, '_id' | 'username' | 'email'>;
  opportunity: Pick<IOpportunity, 'title' | 'ngo_id'>;
  content: string;
  skills?: string[];
  viewed: boolean;
  accepted: boolean;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}