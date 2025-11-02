import { Types } from 'mongoose';
import Application from '../applications/applications.model';
import Opportunity from '../opportunity/opportunity.model';
import User, { IUser } from '../../../models/User';
import { IOpportunity } from '../opportunity/opportunity.model';
import { PopulatedApplication } from './dashboard.types';

export class DashboardService {
  async getDashboardData(ngoId: string) {
    // Find all opportunities for this NGO
    const opportunities = await Opportunity.find({ ngo_id: ngoId });
    const opportunityIds = opportunities.map(opp => opp._id);

    // Get applications for these opportunities
    const applications = (await Application.find({
      opportunity: { $in: opportunityIds }
    })
    .populate('user', '_id username email')
    .populate('opportunity', 'title ngo_id')
    .lean()) as unknown as PopulatedApplication[];

    const applicationsCount = applications.length;
    const opportunitiesCount = opportunities.length;
    
    // Count unique volunteers
    const uniqueVolunteers = new Set(applications.map(app => 
      (app.user._id as Types.ObjectId).toString()
    ));
    const volunteersCount = uniqueVolunteers.size;
    
    const pendingCount = applications.filter(app => app.status === 'pending').length;

    // Get latest 5 applications
    const latestApplications = applications
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5);

    return {
      applications: {
        totalReceived: applicationsCount,
        pendingCount
      },
      volunteers: volunteersCount,
      opportunities: opportunitiesCount,
      latestApplications: latestApplications.map(app => ({
        id: app._id,
        volunteerName: app.user.username,
        volunteerEmail: app.user.email,
        opportunityTitle: app.opportunity.title,
        content: app.content,
        skills: app.skills || [],
        status: app.status,
        createdAt: app.createdAt
      }))
    };
  }
}

