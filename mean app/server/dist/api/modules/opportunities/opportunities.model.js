"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const opportunitySchema = new mongoose_1.Schema({
    id: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    organization: { type: String, required: true },
    location: { type: String, required: true },
    requirements: [{ type: String }],
    datePosted: { type: Date, default: Date.now },
    deadline: { type: Date, required: true },
    category: { type: String, required: true },
    volunteersNeeded: { type: Number, required: true },
    volunteersRegistered: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive', 'completed'], default: 'active' }
});
exports.default = (0, mongoose_1.model)('Opportunity', opportunitySchema);
