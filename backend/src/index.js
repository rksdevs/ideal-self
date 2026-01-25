import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import authRoutes from './routes/auth.js';
import pathTemplateRoutes from './routes/pathTemplate.js';
import pathRoutes from './routes/path.js';

const app = express();

app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
  });
  next();
});

// Routes
// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Auth routes
app.use('/api/auth', authRoutes);

// Path template routes
app.use('/api/templates', pathTemplateRoutes);

// User path routes (requires auth)
app.use('/api/paths', pathRoutes);

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ message: 'IdealSelf API working' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});