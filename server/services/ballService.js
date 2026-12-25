
import { broadcastBall } from '../websocket/websocketServer.js';
import Match from '../models/Match.js';
import Ball from '../models/Ball.js';
import {
  lockPredictionsForOver,
  scoreCompletedOver,
} from './predictionService.js';

// Calculate scoreboard from stored deliveries
export const getScoreboard = async (matchId, innings = 1) => {
  const match = await Match.findOne({ matchId });

  if (!match) {
    throw new Error('Match not found');
  }

  const balls = await Ball.find({
    match: match._id,
    innings,
  }).sort({ seq: 1 });

  const totalRuns = balls.reduce(
    (sum, delivery) => sum + delivery.totalRuns,
    0
  );

  const wickets = balls.filter(
    (delivery) => delivery.isWicket
  ).length;

  const legalBalls = balls.filter(
    (delivery) => delivery.isLegal
  ).length;

  const overs = Math.floor(legalBalls / 6);
  const ballsInOver = legalBalls % 6;

  const runRate =
    legalBalls > 0
      ? Number((totalRuns / (legalBalls / 6)).toFixed(2))
      : 0;

  return {
    matchId,
    innings,
    runs: totalRuns,
    wickets,
    overs: `${overs}.${ballsInOver}`,
    legalBalls,
    runRate,
  };
};

// Save one delivery and assign its sequence number
export const processBall = async (matchId, deliveryData) => {
  const match = await Match.findOne({ matchId });

  if (!match) {
    throw new Error('Match not found');
  }

  const {
    innings,
    batsmanRuns = 0,
    extraRuns = 0,
    extraType = null,
    isWicket = false,
    wicketType = null,
    dismissedPlayer = null,
    batsman = null,
    bowler = null,
  } = deliveryData;

  if (![1, 2].includes(innings)) {
    throw new Error('Invalid innings number');
  }

  if (
    !Number.isInteger(batsmanRuns) ||
    !Number.isInteger(extraRuns) ||
    batsmanRuns < 0 ||
    extraRuns < 0
  ) {
    throw new Error('Runs must be non-negative integers');
  }

  const isLegal = !['wide', 'no-ball'].includes(extraType);
  const totalRuns = batsmanRuns + extraRuns;

  // Atomically allocate the next sequence number
  const updatedMatch = await Match.findOneAndUpdate(
    { _id: match._id },
    { $inc: { lastSeq: 1 } },
    { returnDocument: 'after' }
  );

  if (!updatedMatch) {
    throw new Error('Could not allocate delivery sequence number');
  }

  const seq = updatedMatch.lastSeq;

  // Calculate current over and ball position
  const previousLegalBalls = await Ball.countDocuments({
    match: match._id,
    innings,
    isLegal: true,
  });

  const over = Math.floor(previousLegalBalls / 6);
  const ball = (previousLegalBalls % 6) + 1;

  // Lock predictions when the first delivery of an over begins
  if (previousLegalBalls % 6 === 0) {
    await lockPredictionsForOver(matchId, innings, over);
  }

  // Save delivery
  const savedBall = await Ball.create({
    match: match._id,
    seq,
    innings,
    over,
    ball,
    batsmanRuns,
    extraRuns,
    extraType,
    totalRuns,
    isLegal,
    isWicket,
    wicketType,
    dismissedPlayer,
    batsman,
    bowler,
  });

  // Score predictions after the sixth legal delivery
  if (isLegal && ball === 6) {
    await scoreCompletedOver(matchId, innings, over);
  }

  // Broadcast the saved delivery
  broadcastBall(matchId, savedBall);

  return {
    ball: savedBall,
    scoreboard: await getScoreboard(matchId, innings),
  };
};
