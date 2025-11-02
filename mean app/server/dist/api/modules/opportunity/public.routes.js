"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const opportunity_model_1 = __importDefault(require("./opportunity.model"));
const router = (0, express_1.Router)();
// Public GET endpoint for opportunities
router.get("/", async (req, res) => {
    try {
        const opportunities = await opportunity_model_1.default.find();
        res.status(200).json(opportunities);
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
});
// Public GET endpoint for a single opportunity
router.get("/:id", async (req, res) => {
    try {
        const opportunity = await opportunity_model_1.default.findById(req.params.id);
        if (!opportunity) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found"
            });
        }
        res.status(200).json(opportunity);
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
});
exports.default = router;
