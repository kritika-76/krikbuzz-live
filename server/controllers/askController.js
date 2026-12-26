
import { GoogleGenAI } from '@google/genai';
import Match from '../models/Match.js';
import Ball from '../models/Ball.js';

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const FALLBACK_ANSWER =
  "I don't have enough match data to answer that yet.";

const getDatabaseAnswer = (question, matchContext) => {
  const q = question.toLowerCase();

  const innings = matchContext.innings.find(
    (item) => item.innings === matchContext.currentInnings
  );

  if (!innings) return FALLBACK_ANSWER;

  // Check run rate before other run-related questions.
  if (/run rate|scoring rate/.test(q)) {
    const rate =
      innings.legalBalls > 0
        ? (innings.runs / (innings.legalBalls / 6)).toFixed(2)
        : '0.00';

    return `Current run rate: ${rate}.`;
  }

  if (/\bscore\b|how many runs|total runs/.test(q)) {
    return `Current score: ${innings.runs}/${innings.wickets} in ${innings.overs} overs.`;
  }

  if (/wicket/.test(q)) {
    return `Current wickets: ${innings.wickets}.`;
  }

  if (/over/.test(q)) {
    return `Completed overs: ${innings.overs}.`;
  }

  if (/venue|stadium|where/.test(q)) {
    return `Match venue: ${matchContext.venue}.`;
  }

  if (/team|playing/.test(q)) {
    return `Teams: ${matchContext.teams
      .map((team) => team.name)
      .join(' vs ')}.`;
  }

  return null;
};

export const askMatch = async (req, res) => {
  try {
    const { id } = req.params;
    const question = req.body?.question;

    if (
      typeof question !== 'string' ||
      !question.trim()
    ) {
      return res.status(400).json({
        message: 'Question is required.',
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
    })
      .sort({ seq: 1 })
      .lean();

    const inningsData = [1, 2].map((innings) => {
      const inningsBalls = balls.filter(
        (ball) => ball.innings === innings
      );

      const runs = inningsBalls.reduce(
        (total, ball) => total + (ball.totalRuns || 0),
        0
      );

      const wickets = inningsBalls.filter(
        (ball) => ball.isWicket
      ).length;

      const legalBalls = inningsBalls.filter(
        (ball) => ball.isLegal
      ).length;

      return {
        innings,
        runs,
        wickets,
        legalBalls,
        overs: `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`,
        deliveries: inningsBalls.slice(-12).map((ball) => ({
          seq: ball.seq,
          over: ball.over,
          ball: ball.ball,
          runs: ball.totalRuns,
          isWicket: ball.isWicket,
          commentary: ball.commentary,
        })),
      };
    });

    const matchContext = {
      matchId: match.matchId,
      teams: [match.team1, match.team2],
      venue: match.venue,
      status: match.status,
      currentInnings: match.currentInnings,
      innings: inningsData,
    };

    // First answer questions directly from verified database values.
    const databaseAnswer = getDatabaseAnswer(
      question.trim(),
      matchContext
    );

    if (databaseAnswer) {
      return res.status(200).json({
        answer: databaseAnswer,
        source: 'database',
      });
    }

    // If Gemini is unavailable, fail gracefully.
    if (!ai) {
      return res.status(200).json({
        answer: FALLBACK_ANSWER,
        source: 'database',
      });
    }

    const prompt = `
You are Krikbuzz Live's cricket match assistant.

Answer using ONLY the supplied match data.

Rules:
- Never invent scores, player names, statistics or events.
- Never assume information that is not present.
- If the answer cannot be verified from the data, reply exactly:
  "${FALLBACK_ANSWER}"
- Keep the answer short and factual.

MATCH DATA:
${JSON.stringify(matchContext)}

QUESTION:
${question.trim()}
`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
        config: { temperature: 0 },
      });

      const answer = response.text?.trim();

      if (!answer) {
        throw new Error('Empty AI response');
      }

      return res.status(200).json({
        answer,
        source: 'gemini',
      });
    } catch (aiError) {
      console.error(
        'Ask Match Gemini unavailable:',
        aiError.message
      );

      return res.status(200).json({
        answer: FALLBACK_ANSWER,
        source: 'database',
      });
    }
  } catch (error) {
    
    console.error('Ask the Match error:', error.message);

    return res.status(500).json({
      message: 'Unable to retrieve match data right now.',
    });
  }
};
