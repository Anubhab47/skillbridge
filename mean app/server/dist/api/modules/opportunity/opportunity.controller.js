"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteOpportunity = exports.updateOpportunity = exports.getOpportunityById = exports.getOpportunities = exports.createOpportunity = void 0;
const opportunity_model_1 = __importDefault(require("./opportunity.model"));
// CREATE
const createOpportunity = async (req, res) => {
    try {
        const opportunity = new opportunity_model_1.default(req.body);
        await opportunity.save();
        res.status(201).json(opportunity);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.createOpportunity = createOpportunity;
// READ ALL
const getOpportunities = async (_req, res) => {
    try {
        const opportunities = await opportunity_model_1.default.find();
        return res.status(200).json({
            success: true,
            data: opportunities
        });
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
};
exports.getOpportunities = getOpportunities;
// READ ONE
const getOpportunityById = async (req, res) => {
    try {
        const opportunity = await opportunity_model_1.default.findById(req.params.id);
        if (!opportunity)
            return res.status(404).json({ error: "Not found" });
        res.json(opportunity);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.getOpportunityById = getOpportunityById;
// UPDATE
const updateOpportunity = async (req, res) => {
    try {
        const opportunity = await opportunity_model_1.default.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!opportunity)
            return res.status(404).json({ error: "Not found" });
        res.json(opportunity);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.updateOpportunity = updateOpportunity;
// DELETE
const deleteOpportunity = async (req, res) => {
    try {
        const opportunity = await opportunity_model_1.default.findByIdAndDelete(req.params.id);
        if (!opportunity)
            return res.status(404).json({ error: "Not found" });
        res.json({ message: "Deleted successfully" });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.deleteOpportunity = deleteOpportunity;
