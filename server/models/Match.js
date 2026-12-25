
import mongoose from 'mongoose';

const matchSchema = new mongoose.Schema(
  {
    // Unique match identifier (e.g. demo)
lastSeq: {
  type: Number,
  default: 0,
  min: 0,
},

matchId: {
  type: String,
  required: true,
  unique: true,
  trim: true,
},

    // First team
    team1: {
      name: {
        type: String,
        required: true,
        trim: true,
      },
      shortName: {
        type: String,
        required: true,
        trim: true,
      },
    },

    // Second team
    team2: {
      name: {
        type: String,
        required: true,
        trim: true,
      },
      shortName: {
        type: String,
        required: true,
        trim: true,
      },
    },

    venue: {
      type: String,
      default: 'Unknown',
      trim: true,
    },

    status: {
      type: String,
      enum: ['scheduled', 'live', 'completed'],
      default: 'scheduled',
    },

    // Current innings: 1 or 2
    currentInnings: {
      type: Number,
      enum: [1, 2],
      default: 1,
    },

    toss: {
      winner: {
        type: String,
        default: null,
      },
      decision: {
        type: String,
        enum: ['bat', 'bowl', null],
        default: null,
      },
    },

    startTime: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Match = mongoose.model('Match', matchSchema);

export default Match;
