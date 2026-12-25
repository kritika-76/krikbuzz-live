
import { WebSocketServer, WebSocket } from 'ws';
import { URL } from 'node:url';

import Match from '../models/Match.js';
import Ball from '../models/Ball.js';

let wss;

// Keep track of connected clients
const clients = new Set();

// Send one ball to a client
// Send one ball to a client
const sendBall = (client, ball, matchId) => {
  if (client.socket.readyState !== WebSocket.OPEN) return;

  client.socket.send(
    JSON.stringify({
      type: 'ball',
      ...ball,
      matchId,
    })
  );
};

// Start the WebSocket server
export const initializeWebSocket = (server) => {
  wss = new WebSocketServer({
    server,
    path: '/ws',
  });

  wss.on('connection', async (socket, request) => {
    const client = {
      socket,
      matchId: null,
      replaying: true,
      pendingBalls: [],
      lastSentSeq: 0,
    };

    clients.add(client);

    try {
      const requestUrl = new URL(
        request.url,
        'http://localhost'
      );

      const matchId = requestUrl.searchParams.get('matchId');
      const sinceValue = requestUrl.searchParams.get('since') ?? '0';
      const since = Number(sinceValue);

      if (
        !matchId ||
        !Number.isSafeInteger(since) ||
        since < 0
      ) {
        socket.close(1008, 'Invalid matchId or since parameter');
        clients.delete(client);
        return;
      }
     client.matchId = matchId;
      const match = await Match.findOne({ matchId });

      if (!match) {
        socket.close(1008, 'Match not found');
        clients.delete(client);
        return;
      }

      client.matchId = matchId;
      client.lastSentSeq = since;

      // Fetch all missed deliveries in sequence order
      const missedBalls = await Ball.find({
        match: match._id,
        seq: { $gt: since },
      })
        .sort({ seq: 1 })
        .lean();

      // Replay missed deliveries
      for (const ball of missedBalls) {
        if (socket.readyState !== WebSocket.OPEN) break;

        sendBall(client, ball, matchId);
        client.lastSentSeq = ball.seq;
      }

      // Send deliveries received while replay was running
      client.pendingBalls.sort((a, b) => a.seq - b.seq);

      for (const ball of client.pendingBalls) {
        if (ball.seq <= client.lastSentSeq) continue;
        if (socket.readyState !== WebSocket.OPEN) break;

        sendBall(client, ball, matchId);
        client.lastSentSeq = ball.seq;
      }

      client.pendingBalls = [];
      client.replaying = false;

      console.log(
        `Fan connected to ${matchId} from sequence ${since}`
      );
    } catch (error) {
      console.error('WebSocket connection error:', error.message);
      socket.close(1011, 'Unable to load match history');
      clients.delete(client);
    }

    socket.on('close', () => {
      clients.delete(client);
    });

    socket.on('error', (error) => {
      console.error('WebSocket client error:', error.message);
      clients.delete(client);
    });
  });

  console.log('WebSocket server initialized on /ws');
};

// Broadcast a newly saved delivery to connected fans
export const broadcastBall = (matchId, ball) => {
  const ballData =
    typeof ball.toObject === 'function'
      ? ball.toObject()
      : ball;

  for (const client of clients) {
    if (client.matchId !== matchId) continue;
    if (client.socket.readyState !== WebSocket.OPEN) continue;

    if (client.replaying) {
      client.pendingBalls.push(ballData);
      continue;
    }

    if (ballData.seq <= client.lastSentSeq) continue;

    sendBall(client, ballData, matchId);
    client.lastSentSeq = ballData.seq;
  }
};




// Broadcast a new chat message to connected fans
export const broadcastChatMessage = (matchId, message) => {
  const messageData =
    typeof message.toObject === 'function'
      ? message.toObject()
      : message;

  const payload = JSON.stringify({
    type: 'chat',
    matchId,
    data: messageData,
  });

  for (const client of clients) {
    if (client.matchId !== matchId) continue;
    if (client.socket.readyState !== WebSocket.OPEN) continue;

    client.socket.send(payload);
  }
};
