"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const opportunity_model_1 = __importDefault(require("./api/modules/opportunity/opportunity.model"));
dotenv_1.default.config();
const app = (0, express_1.default)();
// Configure CORS - allow all origins for testing
app.use((0, cors_1.default)());
// Basic middleware
app.use(express_1.default.json());
// Simple GET endpoint for opportunities
app.get('/api/opportunities', async (req, res) => {
    try {
        const opportunities = await opportunity_model_1.default.find();
        res.json(opportunities);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch opportunities' });
    }
});
// Simple GET endpoint for single opportunity
app.get('/api/opportunities/:id', async (req, res) => {
    try {
        const opportunity = await opportunity_model_1.default.findById(req.params.id);
        if (!opportunity) {
            return res.status(404).json({ error: 'Opportunity not found' });
        }
        res.json(opportunity);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch opportunity' });
    }
});
exports.default = app;
