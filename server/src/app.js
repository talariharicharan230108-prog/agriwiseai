import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import fieldsRoutes from './routes/fields.js';
import advisoryRoutes from './routes/advisory.js';
import diagnoseRoutes from './routes/diagnose.js';
import { errorHandler } from './middleware/errorHandler.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();


const app = express();
const PORT = process.env.PORT || 5000;

// Security and utility middleware
app.use(helmet());
app.use(cors({
  origin: '*', // Customize this for production
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Global Rate Limiter: 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again after 15 minutes" }
});

app.use('/api/', limiter);

// API v1 Routing
app.use('/api/v1/fields', fieldsRoutes);
app.use('/api/v1/advisory', advisoryRoutes);
app.use('/api/v1/diagnose', diagnoseRoutes);

// Health check route
app.get('/health', (req, res) => {
  return res.status(200).json({ status: "healthy", timestamp: new Date() });
});

// Unhandled route catcher
app.use((req, res, next) => {
  return res.status(404).json({ error: "Endpoint not found" });
});

// Error handling middleware
app.use(errorHandler);

// Listen to port (when running standalone)
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`[AgriWise AI Backend] Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
  });
}

export default app;
