"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const path_1 = __importDefault(require("path"));
const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'MEAN App API',
            version: '1.0.0',
            description: 'API documentation for the MEAN application',
        },
        servers: [
            {
                url: 'http://localhost:5000',
                description: 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            }
        },
        security: [{
                bearerAuth: []
            }]
    },
    apis: [
        './src/api/modules/**/*.ts',
        './src/routes/**/*.ts',
        './src/middleware/**/*.ts'
    ], // Path to API docs
};
const swaggerSpec = (0, swagger_jsdoc_1.default)(options);
const setupSwagger = (app) => {
    // Serve Swagger JSON at /api/swagger.json
    app.get('/api/swagger.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.send(swaggerSpec);
    });
    // Serve custom Swagger UI
    app.get('/api/docs', (_req, res) => {
        res.sendFile(path_1.default.join(__dirname, '../public/swagger.html'));
    });
};
exports.default = setupSwagger;
