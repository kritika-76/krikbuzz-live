
import Prediction from '../models/Prediction.js';
import Match from '../models/Match.js';
import mongoose from 'mongoose';
import { isOverStarted } from '../services/predictionService.js';

// Submit a prediction for an upcoming over
export const submitPrediction = async (req, res) => {
  try {
    const { id } = req.params;
    const { innings, over, bucket } = req.body;

    // Validate prediction details
    if (![1, 2].includes(innings)) {
      return res.status(400).json({
        message: 'Invalid innings number.',
      });
    }

    if (!Number.isInteger(over) || over < 0) {
      return res.status(400).json({
        message: 'Invalid over number.',
      });
    }

    if (!['0-5', '6-10', '11+'].includes(bucket)) {
      return res.status(400).json({
        message: 'Invalid prediction bucket.',
      });
    }

    // Check whether the match exists
    const match = await Match.findOne({ matchId: id });

    if (!match) {
      return res.status(404).json({
        message: 'Match not found.',
      });
    }

    // Prevent predictions after the over has started
const overStarted = await isOverStarted(id, innings, over);

if (overStarted) {
  return res.status(409).json({
    message: 'Predictions for this over are locked.',
  });
}

    // Check whether the user has already predicted this over
    const existingPrediction = await Prediction.findOne({
      user: req.user.id,
      match: match._id,
      innings,
      over,
    });

    if (existingPrediction) {
      return res.status(409).json({
        message: 'You have already submitted a prediction for this over.',
      });
    }

    // Create prediction
    const prediction = await Prediction.create({
      user: req.user.id,
      match: match._id,
      innings,
      over,
      bucket,
    });

    return res.status(201).json({
      message: 'Prediction submitted successfully.',
      prediction,
    });
  } catch (error) {
    // Handle duplicate submissions safely
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'You have already submitted a prediction for this over.',
      });
    }

    console.error('Submit prediction error:', error.message);

    return res.status(500).json({
      message: 'Failed to submit prediction.',
    });
  }
};



// Get prediction leaderboard for a match
export const getLeaderboard = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Match.findOne({ matchId: id });

    if (!match) {
      return res.status(404).json({
        message: 'Match not found.',
      });
    }

    const leaderboard = await Prediction.aggregate([
      {
        $match: {
          match: new mongoose.Types.ObjectId(match._id),
          isScored: true,
        },
      },
      {
        $group: {
          _id: '$user',
          totalPoints: { $sum: '$points' },
          predictionsCount: { $sum: 1 },
        },
      },
      {
        $sort: {
          totalPoints: -1,
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $unwind: '$user',
      },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          name: '$user.name',
          totalPoints: 1,
          predictionsCount: 1,
        },
      },
    ]);

    return res.status(200).json({
      leaderboard,
    });
  } catch (error) {
    console.error('Leaderboard error:', error.message);

    return res.status(500).json({
      message: 'Failed to retrieve leaderboard.',
    });
  }
};


// Get global leaderboard across all matches
export const getGlobalLeaderboard = async (req, res) => {
  try {
    const leaderboard = await Prediction.aggregate([
      {
        $match: {
          isScored: true,
        },
      },
      {
        $group: {
          _id: '$user',
          totalPoints: {
            $sum: '$points',
          },
          predictionsCount: {
            $sum: 1,
          },
          matches: {
            $addToSet: '$match',
          },
        },
      },
      {
        $sort: {
          totalPoints: -1,
          predictionsCount: -1,
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $unwind: '$user',
      },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          name: '$user.name',
          totalPoints: 1,
          predictionsCount: 1,
          matchesPlayed: {
            $size: '$matches',
          },
        },
      },
    ]);

    return res.status(200).json({
      leaderboard,
    });
  } catch (error) {
    console.error('Global leaderboard error:', error.message);

    return res.status(500).json({
      message: 'Failed to retrieve global leaderboard.',
    });
  }
};
