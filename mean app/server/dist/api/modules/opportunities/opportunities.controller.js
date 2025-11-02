"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteOpportunity = exports.updateOpportunity = exports.createOpportunity = exports.getOpportunity = exports.listOpportunities = void 0;
const opportunities_model_1 = __importDefault(require("./opportunities.model"));
const mongoose_1 = __importDefault(require("mongoose"));
const listOpportunities = async (req, res) => {
    try {
        const items = await opportunities_model_1.default.find().sort({ createdAt: -1 });
        res.status(200).json({ message: 'Opportunities fetched', data: items });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
exports.listOpportunities = listOpportunities;
const getOpportunity = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id))
            return res.status(400).json({ message: 'Invalid id' });
        const item = await opportunities_model_1.default.findById(id);
        if (!item)
            return res.status(404).json({ message: 'Not found' });
        res.status(200).json({ message: 'Opportunity fetched', data: item });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
exports.getOpportunity = getOpportunity;
const createOpportunity = async (req, res) => {
    try {
        const payload = req.body;
        const item = new opportunities_model_1.default(payload);
        await item.save();
        res.status(201).json({ message: 'Opportunity created', data: item });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
exports.createOpportunity = createOpportunity;
const updateOpportunity = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id))
            return res.status(400).json({ message: 'Invalid id' });
        const payload = req.body;
        const item = await opportunities_model_1.default.findByIdAndUpdate(id, payload, { new: true });
        if (!item)
            return res.status(404).json({ message: 'Not found' });
        res.status(200).json({ message: 'Opportunity updated', data: item });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
exports.updateOpportunity = updateOpportunity;
const deleteOpportunity = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id))
            return res.status(400).json({ message: 'Invalid id' });
        const item = await opportunities_model_1.default.findByIdAndDelete(id);
        if (!item)
            return res.status(404).json({ message: 'Not found' });
        res.status(200).json({ message: 'Opportunity deleted' });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
exports.deleteOpportunity = deleteOpportunity;
