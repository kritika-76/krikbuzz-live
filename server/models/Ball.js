
import mongoose from 'mongoose';

const ballSchema = new mongoose.Schema(
  {
    // Reference to the match
    match: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Match',
      required: true,
      index: true,
    },

    // Unique increasing sequence number within a match
    seq: {
      type: Number,
      required: true,
      min: 1,
    },

    // Innings number
    innings: {
      type: Number,
      required: true,
      enum: [1, 2],
    },

    // Over number (0-based: first over = 0)
    over: {
      type: Number,
      required: true,
      min: 0,
    },

    // Ball number within the over
    ball: {
      type: Number,
      required: true,
      min: 1,
    },

    // Runs scored by the batter
    batsmanRuns: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Extra runs (wide, no-ball, bye, leg-bye)
    extraRuns: {
      type: Number,
      default: 0,
      min: 0,
    },

    extraType: {
      type: String,
      enum: ['wide', 'no-ball', 'bye', 'leg-bye', null],
      default: null,
    },

    // Total runs added to the team score
    totalRuns: {
      type: Number,
      required: true,
      min: 0,
    },

    // Whether this delivery counts as a legal ball
    isLegal: {
      type: Boolean,
      required: true,
      default: true,
    },

    // Wicket information
    isWicket: {
      type: Boolean,
      default: false,
    },

    wicketType: {
      type: String,
      enum: [
        'bowled',
        'caught',
        'lbw',
        'run-out',
        'stumped',
        'hit-wicket',
        'other',
        null,
      ],
      default: null,
    },

    dismissedPlayer: {
      type: String,
      default: null,
    },

    // Player information
    batsman: {
      type: String,
      default: null,
    },

    bowler: {
      type: String,
      default: null,
    },

    // AI commentary will be added asynchronously
    commentary: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// A match cannot have duplicate sequence numbers
ballSchema.index({ match: 1, seq: 1 }, { unique: true });

// Efficient match history retrieval
ballSchema.index({ match: 1, innings: 1, over: 1, ball: 1 });

const Ball = mongoose.model('Ball', ballSchema);

export default Ball;
