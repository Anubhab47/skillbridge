import dotenv from "dotenv";
import http from "http";
import connectDB from "./config/db";
import app from "./app";
import { SocketService } from "./config/socket";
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

if (!swaggerFilePath) {
  console.error('⚠️  Swagger file not found. looked at these paths:\n', candidatePaths.join('\n'));
  // mount a simple message so the route doesn't crash
  app.get(['/api-docs', '/api/docs'], (_req, res) => {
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
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
}


dotenv.config();


connectDB();

const PORT = process.env.PORT || 5000;


const server = http.createServer(app);

const socketService = new SocketService(server);


(global as any).socketService = socketService;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`WebSocket server initialized`);
});


process.on('unhandledRejection', (err: Error) => {
  console.log('UNHANDLED REJECTION!  Shutting down...');
  console.log(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});


process.on('uncaughtException', (err: Error) => {
  console.log('UNCAUGHT EXCEPTION!  Shutting down...');
  console.log(err.name, err.message);
  process.exit(1);
});


process.on('SIGTERM', () => {
  console.log(' SIGTERM RECEIVED. Shutting down gracefully');
  server.close(() => {
    console.log(' Process terminated!');
  });
});
