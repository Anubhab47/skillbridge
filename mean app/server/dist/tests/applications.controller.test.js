"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const applications_controller_1 = require("../api/modules/applications/applications.controller");
const applicationService = __importStar(require("../api/modules/applications/application.service"));
jest.mock("../api/modules/applications/application.service");
describe("Applications Controller", () => {
    let mockReq;
    let mockRes;
    beforeEach(() => {
        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
    });
    // -----------------------
    // ✅ createApplication()
    // -----------------------
    describe("createApplication", () => {
        beforeEach(() => {
            mockReq = {
                body: { content: "This is a sample app", skills: ["Node", "Angular"] },
                user: "123",
            };
        });
        it("should return 400 if content is empty", async () => {
            mockReq.body = { content: "" };
            await (0, applications_controller_1.createApplication)(mockReq, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({
                message: "Content is required and cannot be empty!",
            });
        });
        it("should create application successfully", async () => {
            const mockData = { id: "1", content: "App Content" };
            applicationService.createApplication.mockResolvedValue(mockData);
            await (0, applications_controller_1.createApplication)(mockReq, mockRes);
            expect(applicationService.createApplication).toHaveBeenCalledWith("123", "This is a sample app", ["Node", "Angular"]);
            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith({
                message: "Successfully Sent Application",
                data: mockData,
            });
        });
    });
    // -----------------------
    // ✅ getApplicationById()
    // -----------------------
    describe("getApplicationById", () => {
        beforeEach(() => {
            mockReq = { params: { id: "abc123" } };
        });
        it("should return 400 if ID is missing", async () => {
            mockReq = { params: {} };
            await (0, applications_controller_1.getApplicationById)(mockReq, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({
                message: "Application ID is required",
            });
        });
        it("should return application if found", async () => {
            const mockApp = { id: "abc123", content: "Test App" };
            applicationService.getApplicationById.mockResolvedValue(mockApp);
            await (0, applications_controller_1.getApplicationById)(mockReq, mockRes);
            expect(applicationService.getApplicationById).toHaveBeenCalledWith("abc123");
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({
                message: "Application retrieved successfully",
                data: mockApp,
            });
        });
    });
});
