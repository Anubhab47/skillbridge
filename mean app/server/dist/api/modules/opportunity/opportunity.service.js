"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteOpportunityService = exports.updateOpportunityService = exports.getOpportunityByIdService = exports.getOpportunitiesService = exports.createOpportunityService = void 0;
const opportunity_model_1 = __importDefault(require("./opportunity.model"));
// CREATE
const createOpportunityService = async (data) => {
    const opportunity = new opportunity_model_1.default(data);
    return await opportunity.save();
};
exports.createOpportunityService = createOpportunityService;
// READ ALL
const getOpportunitiesService = async () => {
    return await opportunity_model_1.default.find();
};
exports.getOpportunitiesService = getOpportunitiesService;
// READ ONE
const getOpportunityByIdService = async (id) => {
    return await opportunity_model_1.default.findById(id);
};
exports.getOpportunityByIdService = getOpportunityByIdService;
// UPDATE
const updateOpportunityService = async (id, data) => {
    return await opportunity_model_1.default.findByIdAndUpdate(id, data, { new: true });
};
exports.updateOpportunityService = updateOpportunityService;
// DELETE
const deleteOpportunityService = async (id) => {
    return await opportunity_model_1.default.findByIdAndDelete(id);
};
exports.deleteOpportunityService = deleteOpportunityService;
