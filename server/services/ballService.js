
import { broadcastBall } from '../websocket/websocketServer.js';
import Match from '../models/Match.js';
import Ball from '../models/Ball.js';
import { generateCommentary } from './aiCommentaryService.js';
import {
  lockPredictionsForOver,
  scoreCompletedOver,
} from './predictionService.js';

// Generate AI commentary in the background.
// If Gemini is unavailable, retain the fallback commentary.
const generateBallCommentary = async (matchId, ballId, ballData) => {
  let commentary;

  try {
    commentary = await generateCommentary(ballData);
  } catch (error) {
    console.error(
      'AI commentary unavailable. Keeping fallback:',
      error.message
    );

    // Fallback commentary is already saved with the delivery.
    return;
  }

  try {
    const updatedBall = await Ball.findByIdAndUpdate(
      ballId,
      { commentary },
      { new: true }
    );

    if (updatedBall) {
      broadcastBall(matchId, updatedBall);
    }
  } catch (error) {
    console.error(
      'Could not save or broadcast AI commentary:',
      error.message
    );
  }
};

// Calculate scoreboard from stored deliveries.
export const getScoreboard = async (matchId, innings) => {
  const match = await Match.findOne({ matchId }).select('_id');

  if (!match) {
    throw new Error('Match not found.');
  }

  const [result] = await Ball.aggregate([
    {
      $match: {
        match: match._id,
        innings,
      },
    },
    {
      $group: {
        _id: null,
        runs: { $sum: '$totalRuns' },
        wickets: {
          $sum: {
            $cond: ['$isWicket', 1, 0],
          },
        },
        legalBalls: {
          $sum: {
            $cond: ['$isLegal', 1, 0],
          },
        },
      },
    },
  ]);

  const runs = result?.runs || 0;
  const wickets = result?.wickets || 0;
  const legalBalls = result?.legalBalls || 0;

  const overs = `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;

  const runRate = legalBalls
    ? Number((runs / (legalBalls / 6)).toFixed(2))
    : 0;

  return {
    matchId,
    innings,
    runs,
    wickets,
    overs,
    legalBalls,
    runRate,
  };
};

// Generate immediate fallback commentary from actual delivery data.
const getFallbackCommentary = (isWicket, totalRuns) => {
  if (isWicket) {
    return 'Wicket! A batter has been dismissed.';
  }

  if (totalRuns === 0) {
    return 'No run from this delivery.';
  }

  if (totalRuns === 1) {
    return 'A single run added to the total.';
  }

  if (totalRuns === 2) {
    return 'Two runs added to the total.';
  }

  if (totalRuns === 3) {
    return 'Three runs added to the total.';
  }

  if (totalRuns === 4) {
    return 'Four runs! Beautifully played!';
  }

  if (totalRuns === 6) {
    return 'Six! Maximum runs from the delivery!';
  }

  return `${totalRuns} runs added from the delivery.`;
};

// Save one delivery and assign its sequence number.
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

  // Atomically allocate the next sequence number.
  const updatedMatch = await Match.findOneAndUpdate(
    { _id: match._id },
    { $inc: { lastSeq: 1 } },
    { returnDocument: 'after' }
  );

  if (!updatedMatch) {
    throw new Error('Could not allocate delivery sequence number');
  }

  const seq = updatedMatch.lastSeq;

  // Calculate current over and ball position.
  const previousLegalBalls = await Ball.countDocuments({
    match: match._id,
    innings,
    isLegal: true,
  });

  const over = Math.floor(previousLegalBalls / 6);
  const ball = (previousLegalBalls % 6) + 1;

  // Lock predictions when the first delivery of an over begins.
  if (previousLegalBalls % 6 === 0) {
    await lockPredictionsForOver(matchId, innings, over);
  }

  // Generate instant fallback commentary.
  const fallbackCommentary = getFallbackCommentary(
    isWicket,
    totalRuns
  );

  // Save delivery with commentary already available.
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
    commentary: fallbackCommentary,
  });

  // Score predictions after the sixth legal delivery.
  if (isLegal && ball === 6) {
    await scoreCompletedOver(matchId, innings, over);
  }

  // Broadcast delivery immediately with fallback commentary.
  broadcastBall(matchId, savedBall);

  // Try to replace fallback with AI commentary in the background.
  generateBallCommentary(
    matchId,
    savedBall._id,
    savedBall.toObject()
  );

  return {
    ball: savedBall,
    scoreboard: await getScoreboard(matchId, innings),
  };
};

