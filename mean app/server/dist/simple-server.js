"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
// Enable CORS
app.use((0, cors_1.default)());
// Sample data
const opportunities = [
    {
        _id: '69064f707a52bbef91e379f1',
        ngo_id: '68e54a39efd7b4d902686fae',
        title: 'Website Redesign for Local Shelter',
        description: 'We need a skilled web developer to help modernize our website and make it more user-friendly.',
        required_skills: ['Web Development', 'UI/UX Design', 'Responsive Design'],
        duration: '2 months',
        location: 'Remote',
        status: 'open'
    },
    {
        _id: '69064f707a52bbef91e379f4',
        ngo_id: '68e54a39efd7b4d902686fae',
        title: 'Community Event Coordinator',
        description: 'Need an experienced project manager to help organize and execute our upcoming community events.',
        required_skills: ['Project Management', 'Event Planning', 'Team Coordination'],
        duration: '4 months',
        location: 'Hybrid',
        status: 'open'
    }
];
// GET all opportunities
app.get('/opportunities', (req, res) => {
    res.json(opportunities);
});
// Start server
const PORT = 5001;
app.listen(PORT, () => {
    console.log(`Simple opportunities server running on port ${PORT}`);
});
