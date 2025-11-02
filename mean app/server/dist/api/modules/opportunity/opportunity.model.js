"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const opportunitySchema = new mongoose_1.Schema({
    ngo_id: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    required_skills: { type: [String], required: true },
    duration: { type: String },
    location: { type: String },
    status: { type: String, enum: ["open", "closed"], default: "open" },
});
exports.default = (0, mongoose_1.model)("Opportunity", opportunitySchema);
