
import Match from '../models/Match.js';
import Ball from '../models/Ball.js';
import Prediction from '../models/Prediction.js';

// Check whether an over has already started
export const isOverStarted = async (matchId, innings, over) => {
  const match = await Match.findOne({ matchId });

  if (!match) {
    throw new Error('Match not found');
  }

  const firstBall = await Ball.findOne({
    match: match._id,
    innings,
    over,
  });

  return Boolean(firstBall);
};

// Lock all predictions when an over starts
export const lockPredictionsForOver = async (
  matchId,
  innings,
  over
) => {
  const match = await Match.findOne({ matchId });

  if (!match) {
    throw new Error('Match not found');
  }

  const result = await Prediction.updateMany(
    {
      match: match._id,
      innings,
      over,
      isLocked: false,
    },
    {
      $set: { isLocked: true },
    }
  );

  return result.modifiedCount;
};

// Calculate points for a prediction
const calculatePoints = (predictedBucket, actualBucket) => {
  const buckets = ['0-5', '6-10', '11+'];

  const predictedIndex = buckets.indexOf(predictedBucket);
  const actualIndex = buckets.indexOf(actualBucket);

  if (predictedIndex === actualIndex) {
    return 10;
  }

  if (Math.abs(predictedIndex - actualIndex) === 1) {
    return 3;
  }

  return 0;
};

// Score predictions after an over is completed
export const scoreCompletedOver = async (
  matchId,
  innings,
  over
) => {
  const match = await Match.findOne({ matchId });

  if (!match) {
    throw new Error('Match not found');
  }

  // Get all deliveries in this over
  const balls = await Ball.find({
    match: match._id,
    innings,
    over,
  }).sort({ seq: 1 });

  // An over is complete after six legal deliveries
  const legalBalls = balls.filter((ball) => ball.isLegal).length;

  if (legalBalls < 6) {
    return {
      scored: false,
      message: 'Over is not completed yet.',
    };
  }

  // Include runs from all deliveries, including extras
  const actualRuns = balls.reduce(
    (total, ball) => total + ball.totalRuns,
    0
  );

  let actualBucket;

  if (actualRuns <= 5) {
    actualBucket = '0-5';
  } else if (actualRuns <= 10) {
    actualBucket = '6-10';
  } else {
    actualBucket = '11+';
  }

  // Get predictions that have not been scored yet
  const predictions = await Prediction.find({
    match: match._id,
    innings,
    over,
    isScored: false,
  });

  // Calculate and save points
  for (const prediction of predictions) {
    const points = calculatePoints(
      prediction.bucket,
      actualBucket
    );

    prediction.actualRuns = actualRuns;
    prediction.points = points;
    prediction.isLocked = true;
    prediction.isScored = true;

    await prediction.save();
  }

  return {
    scored: true,
    innings,
    over,
    actualRuns,
    actualBucket,
    predictionsScored: predictions.length,
  };
};

