"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dashboard_service_1 = require("./dashboard.service");
const applications_model_1 = __importDefault(require("../applications/applications.model"));
const opportunities_model_1 = __importDefault(require("../opportunities/opportunities.model"));
// Mock the Application and Opportunity models
jest.mock('../applications/applications.model');
jest.mock('../opportunities/opportunities.model');
describe('DashboardService', () => {
    let dashboardService;
    beforeEach(() => {
        dashboardService = new dashboard_service_1.DashboardService();
    });
    it('should return applications and opportunities counts and latest items', async () => {
        applications_model_1.default.countDocuments.mockResolvedValue(10);
        opportunities_model_1.default.countDocuments.mockResolvedValue(5);
        applications_model_1.default.find.mockReturnValue({ sort: () => ({ limit: () => ['App1', 'App2'] }) });
        opportunities_model_1.default.find.mockReturnValue({ sort: () => ({ limit: () => ['Opp1', 'Opp2'] }) });
        const result = await dashboardService.getDashboardData('test-ngo-id');
        expect(result.applications.totalReceived).toBe(10);
        expect(result.opportunities).toBe(5);
        expect(result.latestApplications).toEqual(['App1', 'App2']);
    });
});
