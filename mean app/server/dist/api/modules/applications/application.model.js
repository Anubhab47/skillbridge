"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const applicationSchema = new mongoose_1.Schema({
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    opportunity: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Opportunity',
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
    },
    content: {
        type: String,
        required: true
    },
    skills: [{
            type: String
        }],
    appliedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});
exports.default = (0, mongoose_1.model)('Application', applicationSchema);
