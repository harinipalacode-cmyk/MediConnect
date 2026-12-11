import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { closeNeo4j } from './config/neo4j.js';
import { initializeDatabase, getDatabaseStatus } from './services/graphService.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import hospitalRoutes from './routes/hospitalRoutes.js';
import specializationRoutes from './routes/specializationRoutes.js';
import assistantRoutes from './routes/assistantRoutes.js';
import graphRoutes from './routes/graphRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  const dbStatus = getDatabaseStatus();
  res.json({
    status: 'ok',
    service: 'MediConnect API',
    database: dbStatus,
    ai: {
      mode: env.gemini.apiKey ? 'gemini' : 'local-nlp-demo',
      model: env.gemini.apiKey ? env.gemini.model : 'deterministic-graph-nlp',
    },
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/specializations', specializationRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/graph', graphRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  await initializeDatabase();
  const server = app.listen(env.port, () => {
    console.log(`[MediConnect] Backend server running on http://localhost:${env.port}`);
  });

  const shutdown = async () => {
    await closeNeo4j();
    server.close(() => process.exit(0));
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer();
