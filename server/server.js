
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import { createDemoMatch } from './services/matchService.js';
import matchRoutes from './routes/matchRoutes.js';
import http from 'node:http';
import { initializeWebSocket } from './websocket/websocketServer.js';
import predictionRoutes from './routes/predictionRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import askRoutes from './routes/askRoutes.js';
import {
  startBallSimulator,
  resetDemoSimulator,
} from './simulator/ballSimulator.js';


const app = express();

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      origin === process.env.CLIENT_URL ||
      origin === 'http://localhost:5173' ||
      origin.endsWith('.vercel.app')
    ) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },
}));

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/matches', predictionRoutes);
app.use('/api/matches', chatRoutes);
app.use('/api/matches', askRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
  });
});

app.post('/api/admin/demo/reset', async (req, res) => {
  try {
    if (
      !process.env.DEMO_RESET_KEY ||
      req.headers['x-reset-key'] !== process.env.DEMO_RESET_KEY
    ) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const result = await resetDemoSimulator();

    res.json(result);
  } catch (error) {
    console.error('Demo reset error:', error.message);
    res.status(500).json({ message: 'Could not reset demo match' });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
const startServer = async () => {
  await connectDB();

  await createDemoMatch();

startBallSimulator();

 const server = http.createServer(app);

initializeWebSocket(server);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Krikbuzz Live backend running on port ${PORT}`);
});
};

startServer();