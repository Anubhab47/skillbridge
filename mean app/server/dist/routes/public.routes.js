"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const opportunity_model_1 = __importDefault(require("../api/modules/opportunity/opportunity.model"));
const publicRouter = express_1.default.Router();
publicRouter.get('/opportunities', async (req, res) => {
    try {
        const opportunities = await opportunity_model_1.default.find();
        res.json(opportunities);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch opportunities' });
    }
});
publicRouter.get('/opportunities/:id', async (req, res) => {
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
exports.default = publicRouter;
