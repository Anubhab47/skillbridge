import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';
import swaggerJsdoc from 'swagger-jsdoc';
import path from 'path';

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

const swaggerSpec = swaggerJsdoc(options);

const setupSwagger = (app: Express): void => {
  // Serve Swagger JSON at /api/swagger.json
  app.get('/api/swagger.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  // Serve custom Swagger UI
  app.get('/api/docs', (_req, res) => {
    res.sendFile(path.join(__dirname, '../public/swagger.html'));
  });
};

export default setupSwagger;
