"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const mongoose_1 = __importDefault(require("mongoose"));
const mongoose_2 = require("mongoose");
// Define Opportunity Schema
const opportunitySchema = new mongoose_2.Schema({
    ngo_id: { type: mongoose_2.Schema.Types.ObjectId, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    required_skills: { type: [String], required: true },
    duration: { type: String },
    location: { type: String },
    status: { type: String, enum: ["open", "closed"], default: "open" },
});
const Opportunity = (0, mongoose_2.model)('Opportunity', opportunitySchema);
// Create Express app
const app = (0, express_1.default)();
// Configure CORS
app.use((0, cors_1.default)());
// Parse JSON bodies
app.use(express_1.default.json());
// GET all opportunities
app.get('/api/opportunities', async (req, res) => {
    try {
        const opportunities = await Opportunity.find();
        res.json(opportunities);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch opportunities' });
    }
});
// GET single opportunity
app.get('/api/opportunities/:id', async (req, res) => {
    try {
        const opportunity = await Opportunity.findById(req.params.id);
        if (!opportunity) {
            return res.status(404).json({ error: 'Opportunity not found' });
        }
        res.json(opportunity);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch opportunity' });
    }
});
// Connect to MongoDB
mongoose_1.default.connect('mongodb://localhost:27017/skillbridge')
    .then(() => {
    console.log('Connected to MongoDB');
    // Start server
    const PORT = 5001;
    app.listen(PORT, () => {
        console.log(`Public opportunities server running on port ${PORT}`);
    });
})
    .catch((error) => {
    console.error('Failed to connect to MongoDB:', error);
});
