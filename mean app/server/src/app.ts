import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Router } from "express";
import Opportunity from "./api/modules/opportunity/opportunity.model";
import dashboardRoutes from "./api/modules/dashboard/dashboard.routes";
import authRoutes from "./api/modules/auth/auth.routes";
import messageRoutes from "./api/modules/message/message.routes";
import applicationsRoutes from "./api/modules/applications/applications.routes";
import opportunityRoutes from './api/modules/opportunity/public.routes';
import setupSwagger from './docs/swagger';
// Swagger serving (add near other middleware, before error handler)
import path from 'path';
import fs from 'fs';
import swaggerUi from 'swagger-ui-express';

// compute possible locations for swagger.json
// When running TS directly: __dirname is project/src (varies). When running compiled: __dirname is dist
const candidatePaths = [
  path.join(__dirname, '..', 'swagger.json'),    // when running from dist (dist + ../swagger.json -> project root)
  path.join(__dirname, 'swagger.json'),          // when swagger.json placed inside dist
  path.join(process.cwd(), 'swagger.json'),      // current working dir (safe fallback)
  path.join(process.cwd(), 'docs', 'swagger.json'),
  path.join(__dirname, '..', 'docs', 'swagger.json'),
];

// find first existing file
let swaggerFilePath: string | null = null;
for (const p of candidatePaths) {
  if (fs.existsSync(p)) {
    swaggerFilePath = p;
    break;
  }
}

/*if (!swaggerFilePath) {
  console.error('⚠️  Swagger file not found. looked at these paths:\n', candidatePaths.join('\n'));
  // mount a simple message so the route doesn't crash
  //app.get(['/api-docs', '/api/docs'], (_req, res) => {
    return res.status(500).json({
      success: false,
      message: 'Swagger file not found on server. Check server logs for expected locations.',
      tried: candidatePaths
    });
  });
} else {
  console.log('✅  Using swagger file at:', swaggerFilePath);
  const swaggerDocument = JSON.parse(fs.readFileSync(swaggerFilePath, 'utf8'));

  // Serve both routes so your reviewer can hit either
  //app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  //app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
}
*/

dotenv.config();

const app = express();

// Configure CORS
app.use(cors({
  origin: ['http://localhost:4200', 'http://127.0.0.1:4200'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Import and use public routes before any middleware
import publicRoutes from './routes/public.routes';
app.use('/api/public', publicRoutes);

// Ensure all responses have proper Content-Type header
app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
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
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes); // Messages route without auth
app.use("/api/opportunities", opportunityRoutes); // Make opportunities public without auth

// Protected routes with authentication
app.use("/api/dashboard", dashboardRoutes);
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use("/api/applications", applicationsRoutes);

// Setup Swagger documentation
setupSwagger(app);

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ 
    message: "Server is running!", 
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development'
  });
});


app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

export default app;
