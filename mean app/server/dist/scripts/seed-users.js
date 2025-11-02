"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedUsers = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const User_1 = __importDefault(require("../models/User"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillbridge';
const seedUsers = async () => {
    try {
        // Connect to MongoDB
        await mongoose_1.default.connect(MONGO_URI);
        console.log('Connected to MongoDB for seeding users');
        // Clear existing users
        await User_1.default.deleteMany({});
        // Create NGO users
        const ngoUsers = [
            {
                email: 'greenearth@example.com',
                username: 'greenearth',
                password: await bcryptjs_1.default.hash('Password123!', 12),
                role: 'ngo',
                organizationName: 'Green Earth Initiative',
                organizationDescription: 'Environmental conservation organization focused on sustainable development',
                isEmailVerified: true
            },
            {
                email: 'techforkids@example.com',
                username: 'techforkids',
                password: await bcryptjs_1.default.hash('Password123!', 12),
                role: 'ngo',
                organizationName: 'Tech for Kids',
                organizationDescription: 'Teaching technology skills to underprivileged children',
                isEmailVerified: true
            },
            {
                email: 'foodbank@example.com',
                username: 'foodbank',
                password: await bcryptjs_1.default.hash('Password123!', 12),
                role: 'ngo',
                organizationName: 'Community Food Bank',
                organizationDescription: 'Providing food security to local communities',
                isEmailVerified: true
            }
        ];
        // Create volunteer users
        const volunteerUsers = [
            {
                email: 'john.doe@example.com',
                username: 'johndoe',
                password: await bcryptjs_1.default.hash('Password123!', 12),
                role: 'volunteer',
                skills: ['Teaching', 'Web Development', 'Project Management'],
                experienceLevel: 'Intermediate',
                isEmailVerified: true
            },
            {
                email: 'sarah.smith@example.com',
                username: 'sarahsmith',
                password: await bcryptjs_1.default.hash('Password123!', 12),
                role: 'volunteer',
                skills: ['Environmental Conservation', 'Social Media', 'Event Planning'],
                experienceLevel: 'Advanced',
                isEmailVerified: true
            },
            {
                email: 'mike.wilson@example.com',
                username: 'mikewilson',
                password: await bcryptjs_1.default.hash('Password123!', 12),
                role: 'volunteer',
                skills: ['Food Service', 'Logistics', 'Customer Service'],
                experienceLevel: 'Beginner',
                isEmailVerified: true
            },
            {
                email: 'emma.davis@example.com',
                username: 'emmadavis',
                password: await bcryptjs_1.default.hash('Password123!', 12),
                role: 'volunteer',
                skills: ['Graphic Design', 'Marketing', 'Content Writing'],
                experienceLevel: 'Intermediate',
                isEmailVerified: true
            }
        ];
        // Insert all users
        const createdNGOs = await User_1.default.insertMany(ngoUsers);
        const createdVolunteers = await User_1.default.insertMany(volunteerUsers);
        console.log(`Created ${createdNGOs.length} NGO users`);
        console.log(`Created ${createdVolunteers.length} volunteer users`);
        return {
            ngos: createdNGOs,
            volunteers: createdVolunteers
        };
    }
    catch (error) {
        console.error('Error seeding users:', error);
        throw error;
    }
};
exports.seedUsers = seedUsers;
// If running this script directly
if (require.main === module) {
    seedUsers()
        .then(() => {
        console.log('Users seeding completed');
        process.exit(0);
    })
        .catch((error) => {
        console.error('Users seeding failed:', error);
        process.exit(1);
    });
}
