"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedMessages = seedMessages;
const Message_1 = __importDefault(require("../models/Message"));
const User_1 = __importDefault(require("../models/User"));
const db_1 = __importDefault(require("../config/db"));
async function seedMessages() {
    try {
        // Connect to MongoDB
        await (0, db_1.default)();
        console.log('Connected to MongoDB');
        // Get random users for seeding
        const users = await User_1.default.find().limit(5);
        if (users.length < 2) {
            console.log('Need at least 2 users in the database');
            process.exit(1);
        }
        // Create some demo messages
        const demoMessages = [
            {
                sender_id: users[0]._id,
                receiver_id: users[1]._id,
                content: "Hey! I saw your profile and I'm interested in volunteering.",
                timestamp: new Date(),
                isRead: true
            },
            {
                sender_id: users[1]._id,
                receiver_id: users[0]._id,
                content: "Hi! That's great to hear. What kind of volunteering are you interested in?",
                timestamp: new Date(Date.now() + 1000),
                isRead: true
            },
            {
                sender_id: users[0]._id,
                receiver_id: users[1]._id,
                content: "I'm particularly interested in environmental conservation projects.",
                timestamp: new Date(Date.now() + 2000),
                isRead: true
            },
            {
                sender_id: users[1]._id,
                receiver_id: users[0]._id,
                content: "Perfect! We have several ongoing projects in that area.",
                timestamp: new Date(Date.now() + 3000),
                isRead: false
            },
            {
                sender_id: users[2]._id,
                receiver_id: users[1]._id,
                content: "Hello, do you have any opportunities for weekend volunteering?",
                timestamp: new Date(Date.now() + 4000),
                isRead: false
            },
            {
                sender_id: users[1]._id,
                receiver_id: users[2]._id,
                content: "Yes, we have multiple weekend programs!",
                timestamp: new Date(Date.now() + 5000),
                isRead: true
            }
        ];
        // Insert messages
        await Message_1.default.insertMany(demoMessages);
        console.log('Demo messages seeded successfully!');
        process.exit(0);
    }
    catch (error) {
        console.error('Error seeding messages:', error);
        process.exit(1);
    }
}
// If running this script directly
if (require.main === module) {
    seedMessages()
        .then(() => {
        console.log('Messages seeding completed successfully');
        process.exit(0);
    })
        .catch((error) => {
        console.error('Messages seeding failed:', error);
        process.exit(1);
    });
}
