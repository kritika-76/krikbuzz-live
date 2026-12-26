
import Match from '../models/Match.js';
import Ball from '../models/Ball.js';
import { getScoreboard } from '../services/ballService.js';
import { startBallSimulator } from '../simulator/ballSimulator.js';


// Start the match simulator (admin only)
export const simulateMatch = async (req, res) => {
  try {
    const { id } = req.params;

    if (id !== 'demo') {
      return res.status(404).json({
        message: 'Match not found.',
      });
    }

    startBallSimulator();

    res.status(200).json({
      message: 'Match simulator started successfully.',
    });
  } catch (error) {
    console.error('Simulator error:', error.message);

    res.status(500).json({
      message: 'Failed to start match simulator.',
    });
  }
};
// Get all matches
export const getMatches = async (req, res) => {
  try {
    const matches = await Match.find().sort({ createdAt: -1 });

    res.status(200).json({
      matches,
    });
  } catch (error) {
    console.error('Get matches error:', error.message);

    res.status(500).json({
      message: 'Failed to retrieve matches.',
    });
  }
};

// Get ball history for a match
export const getMatchBalls = async (req, res) => {
  try {
    const { id } = req.params;

    const since = Number(req.query.since ?? 0);

    if (!Number.isSafeInteger(since) || since < 0) {
      return res.status(400).json({
        message: 'The since parameter must be a non-negative integer.',
      });
    }

    const match = await Match.findOne({ matchId: id });

    if (!match) {
      return res.status(404).json({
        message: 'Match not found.',
      });
    }

      const balls = await Ball.find({
        match: match._id,
        seq: { $gt: since },
      })
        .sort({ seq: -1 })
        .limit(100)
        .lean();

      balls.reverse();

    const scoreboard = await getScoreboard(
      id,
      match.currentInnings
    );

    res.status(200).json({
      balls,
      scoreboard,
    });
  } catch (error) {
    console.error('Get match balls error:', error.message);

    res.status(500).json({
      message: 'Failed to retrieve match balls.',
    });
  }
};
