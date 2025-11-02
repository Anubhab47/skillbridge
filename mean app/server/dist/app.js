"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const dashboard_routes_1 = __importDefault(require("./api/modules/dashboard/dashboard.routes"));
const auth_routes_1 = __importDefault(require("./api/modules/auth/auth.routes"));
const message_routes_1 = __importDefault(require("./api/modules/message/message.routes"));
const applications_routes_1 = __importDefault(require("./api/modules/applications/applications.routes"));
const public_routes_1 = __importDefault(require("./api/modules/opportunity/public.routes"));
const swagger_1 = __importDefault(require("./docs/swagger"));
dotenv_1.default.config();
const app = (0, express_1.default)();
// Configure CORS
app.use((0, cors_1.default)({
    origin: ['http://localhost:4200', 'http://127.0.0.1:4200'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use(express_1.default.static(path_1.default.join(__dirname, 'public')));
// Import and use public routes before any middleware
const public_routes_2 = __importDefault(require("./routes/public.routes"));
app.use('/api/public', public_routes_2.default);
// Ensure all responses have proper Content-Type header
app.use((req, res, next) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    next();
});
// Apply logging middleware first
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});
// Remove auth check for opportunities path
app.use((req, res, next) => {
    if (req.path.includes('/api/opportunities')) {
        return next();
    }
    next();
});
// Public routes first
app.use("/api/auth", auth_routes_1.default);
app.use("/api/messages", message_routes_1.default); // Messages route without auth
app.use("/api/opportunities", public_routes_1.default); // Make opportunities public without auth
// Protected routes with authentication
app.use("/api/dashboard", dashboard_routes_1.default);
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});
app.use("/api/applications", applications_routes_1.default);
// Setup Swagger documentation
(0, swagger_1.default)(app);
// Health check route
app.get("/api/health", (req, res) => {
    res.json({
        message: "Server is running!",
        timestamp: new Date().toISOString(),
        env: process.env.NODE_ENV || 'development'
    });
});
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
});
exports.default = app;
