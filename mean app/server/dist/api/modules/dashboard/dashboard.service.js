"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const applications_model_1 = __importDefault(require("../applications/applications.model"));
const opportunity_model_1 = __importDefault(require("../opportunity/opportunity.model"));
class DashboardService {
    async getDashboardData(ngoId) {
        // Find all opportunities for this NGO
        const opportunities = await opportunity_model_1.default.find({ ngo_id: ngoId });
        const opportunityIds = opportunities.map(opp => opp._id);
        // Get applications for these opportunities
        const applications = (await applications_model_1.default.find({
            opportunity: { $in: opportunityIds }
        })
            .populate('user', '_id username email')
            .populate('opportunity', 'title ngo_id')
            .lean());
        const applicationsCount = applications.length;
        const opportunitiesCount = opportunities.length;
        // Count unique volunteers
        const uniqueVolunteers = new Set(applications.map(app => app.user._id.toString()));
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
exports.DashboardService = DashboardService;
