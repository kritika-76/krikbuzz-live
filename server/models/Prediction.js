
import mongoose from 'mongoose';

const predictionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    match: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Match',
      required: true,
    },

    innings: {
      type: Number,
      required: true,
      enum: [1, 2],
    },

    over: {
      type: Number,
      required: true,
      min: 0,
    },

    bucket: {
      type: String,
      required: true,
      enum: ['0-5', '6-10', '11+'],
    },

    actualRuns: {
      type: Number,
      default: null,
      min: 0,
    },

    points: {
      type: Number,
      default: 0,
      min: 0,
    },

    isLocked: {
      type: Boolean,
      default: false,
    },

    isScored: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// One prediction per user for each match, innings and over.
predictionSchema.index(
  { user: 1, match: 1, innings: 1, over: 1 },
  { unique: true }
);

const Prediction = mongoose.model('Prediction', predictionSchema);

export default Prediction;
