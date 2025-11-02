"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedOpportunities = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const opportunity_model_1 = __importDefault(require("../api/modules/opportunity/opportunity.model"));
const User_1 = __importDefault(require("../models/User"));
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillbridge';
const seedOpportunities = async () => {
    try {
        // Connect to MongoDB
        await mongoose_1.default.connect(MONGO_URI);
        console.log('Connected to MongoDB for seeding opportunities');
        // Clear existing opportunities
        await opportunity_model_1.default.deleteMany({});
        // Get NGO users to associate with opportunities
        const ngoUsers = await User_1.default.find({ role: 'ngo' });
        if (ngoUsers.length === 0) {
            throw new Error('No NGO users found. Please run seed-users.ts first.');
        }
        // Create opportunities
        const opportunities = [
            {
                ngo_id: ngoUsers[0]._id, // Green Earth Initiative
                title: 'Environmental Education Program',
                description: 'Lead workshops on environmental conservation and sustainable practices in local schools',
                required_skills: ['Teaching', 'Environmental Knowledge', 'Public Speaking'],
                duration: '3 months',
                location: 'Various Schools in City Center',
                status: 'open'
            },
            {
                ngo_id: ngoUsers[0]._id,
                title: 'Community Garden Project',
                description: 'Help establish and maintain community gardens in urban areas',
                required_skills: ['Gardening', 'Project Management', 'Community Outreach'],
                duration: '6 months',
                location: 'Multiple City Locations',
                status: 'open'
            },
            {
                ngo_id: ngoUsers[1]._id, // Tech for Kids
                title: 'Coding Workshop Instructor',
                description: 'Teach basic programming concepts to children aged 10-14',
                required_skills: ['Programming', 'Teaching', 'Patient Communication'],
                duration: '4 months',
                location: 'Youth Center Downtown',
                status: 'open'
            },
            {
                ngo_id: ngoUsers[1]._id,
                title: 'Digital Literacy Program',
                description: 'Help seniors learn basic computer and internet skills',
                required_skills: ['Teaching', 'Computer Skills', 'Patient Communication'],
                duration: '2 months',
                location: 'Community Center',
                status: 'open'
            },
            {
                ngo_id: ngoUsers[2]._id, // Community Food Bank
                title: 'Food Distribution Coordinator',
                description: 'Coordinate weekly food distribution events in various neighborhoods',
                required_skills: ['Logistics', 'Leadership', 'Organization'],
                duration: '6 months',
                location: 'Multiple Locations',
                status: 'open'
            },
            {
                ngo_id: ngoUsers[2]._id,
                title: 'Nutrition Education Volunteer',
                description: 'Conduct workshops on healthy eating and meal planning on a budget',
                required_skills: ['Nutrition Knowledge', 'Teaching', 'Public Speaking'],
                duration: '3 months',
                location: 'Food Bank Main Center',
                status: 'open'
            }
        ];
        const createdOpportunities = await opportunity_model_1.default.insertMany(opportunities);
        console.log(`Created ${createdOpportunities.length} opportunities`);
        return createdOpportunities;
    }
    catch (error) {
        console.error('Error seeding opportunities:', error);
        throw error;
    }
};
exports.seedOpportunities = seedOpportunities;
// If running this script directly
if (require.main === module) {
    seedOpportunities()
        .then(() => {
        console.log('Opportunities seeding completed');
        process.exit(0);
    })
        .catch((error) => {
        console.error('Opportunities seeding failed:', error);
        process.exit(1);
    });
}
