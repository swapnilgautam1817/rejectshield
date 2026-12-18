import express from 'express';
import cors from 'cors';
import { createAuthRouter } from './routes/auth.js';
import { createApiRouter } from './routes/api.js';
import { createAgentRouter } from './routes/agent.js';

function resolveAllowedOrigins() {
  const raw = process.env.CLIENT_ORIGIN || process.env.FRONTEND_URL || '';
  if (!raw.trim()) {
    return ['http://localhost:5173'];
  }
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function createApp(store, { agentModel } = {}) {
  const app = express();
  const allowedOrigins = resolveAllowedOrigins();

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: false,
      allowedHeaders: ['Content-Type', 'Authorization'],
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    })
  );

  app.use(express.json({ limit: '12mb' }));

  app.get('/health', (_req, res) => {
    res.json({
      ok: true,
      status: 'healthy',
      dbMode: store.mode,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/auth', createAuthRouter(store));
  app.use('/api/agent', createAgentRouter(store, { model: agentModel }));
  app.use('/api', createApiRouter(store));

  app.use((_req, res) => {
    res.status(404).json({ message: 'Route not found.' });
  });

  app.use((err, _req, res, _next) => {
    if (err.message === 'Origin not allowed by CORS') {
      return res.status(403).json({ message: 'CORS origin denied.' });
    }
    const status = err.statusCode || 500;
    return res.status(status).json({
      message: status >= 500 ? 'Something went wrong on the server.' : err.message,
    });
  });

  return app;
}
