
import Match from '../models/Match.js';
import Ball from '../models/Ball.js';
import { processBall } from '../services/ballService.js';

let simulatorTimer = null;
let isProcessing = false;

const MAX_LEGAL_BALLS = 120;
const MAX_WICKETS = 10;

const generateDelivery = () => {
  const random = Math.random();

  if (random < 0.03) {
    return {
      innings: 1,
      batsmanRuns: 0,
      extraRuns: 1,
      extraType: 'wide',
      batsman: 'Batter',
      bowler: 'Bowler',
    };
  }

  if (random < 0.05) {
    return {
      innings: 1,
      batsmanRuns: 0,
      extraRuns: 1,
      extraType: 'no-ball',
      batsman: 'Batter',
      bowler: 'Bowler',
    };
  }

  if (random < 0.12) {
    return {
      innings: 1,
      batsmanRuns: 0,
      extraRuns: 0,
      isWicket: true,
      wicketType: 'bowled',
      dismissedPlayer: 'Batter',
      batsman: 'Batter',
      bowler: 'Bowler',
    };
  }

  const possibleRuns = [
    0, 0, 0, 1, 1, 1, 2, 2, 3, 4, 4, 6,
  ];

  const batsmanRuns =
    possibleRuns[Math.floor(Math.random() * possibleRuns.length)];

  return {
    innings: 1,
    batsmanRuns,
    extraRuns: 0,
    batsman: 'Batter',
    bowler: 'Bowler',
  };
};

export const startBallSimulator = () => {
  if (simulatorTimer) {
    console.log('Ball simulator is already running.');
    return;
  }

  console.log('T20 ball simulator started.');

  simulatorTimer = setInterval(async () => {
    if (isProcessing) return;

    isProcessing = true;

    try {
      const match = await Match.findOne({ matchId: 'demo' });

      if (!match) {
        console.error('Demo match not found.');
        stopBallSimulator();
        return;
      }

      const legalBalls = await Ball.countDocuments({
        match: match._id,
        innings: 1,
        isLegal: true,
      });

      const wickets = await Ball.countDocuments({
        match: match._id,
        innings: 1,
        isWicket: true,
      });

      if (legalBalls >= MAX_LEGAL_BALLS || wickets >= MAX_WICKETS) {
        console.log('T20 innings completed.');
        stopBallSimulator();
        return;
      }

      const delivery = generateDelivery();
      const result = await processBall('demo', delivery);

      console.log('New delivery:', result.ball.seq);
      console.log('Scoreboard:', result.scoreboard);
    } catch (error) {
      console.error('Simulator error:', error.message);
    } finally {
      isProcessing = false;
    }
  }, 3000);
};

export const stopBallSimulator = () => {
  if (simulatorTimer) {
    clearInterval(simulatorTimer);
    simulatorTimer = null;
    console.log('Ball simulator stopped.');
  }
};
export const resetDemoSimulator = async () => {
  stopBallSimulator();

  // Wait for any delivery already being processed.
  while (isProcessing) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  const match = await Match.findOne({ matchId: 'demo' });

  if (!match) {
    throw new Error('Demo match not found');
  }

  // Delete only deliveries belonging to the demo match.
  await Ball.deleteMany({ match: match._id });

  // Reset match state.
  match.status = 'live';
  match.currentInnings = 1;
  match.lastSeq = 0;
  match.startTime = new Date();

  await match.save();

  // Start a fresh innings.
  startBallSimulator();

  return { message: 'Demo match reset successfully' };
};