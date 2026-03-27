const mongoose = require('mongoose');

const winnerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  matchType: {
    type: String,
    enum: ['5-match', '4-match', '3-match'],
    required: true,
  },
  matchedNumbers: [Number],
  prizeAmount: { type: Number, required: true, default: 0 },
  paymentStatus: {
    type: String,
    enum: ['pending', 'proof_uploaded', 'approved', 'rejected', 'paid'],
    default: 'pending',
  },
  proofFile: { type: String, default: null },
  adminNote: { type: String, default: null },
  paidAt: { type: Date, default: null },
}, { _id: true, timestamps: true });

const drawSchema = new mongoose.Schema({
  month: { type: Number, required: true, min: 1, max: 12 },
  year: { type: Number, required: true },
  drawNumbers: {
    type: [Number],
    validate: {
      validator: arr => arr.length === 5 && arr.every(n => n >= 1 && n <= 45),
      message: 'Draw must have exactly 5 numbers between 1 and 45',
    },
  },
  drawType: {
    type: String,
    enum: ['random', 'algorithmic'],
    default: 'random',
  },
  algorithmMode: {
    type: String,
    enum: ['most-frequent', 'least-frequent'],
    default: 'most-frequent',
  },
  status: {
    type: String,
    enum: ['draft', 'simulated', 'published'],
    default: 'draft',
  },

  // Prize pool
  prizePool: {
    total: { type: Number, default: 0 },
    tier5: { type: Number, default: 0 },   // 40% + rollover
    tier4: { type: Number, default: 0 },   // 35%
    tier3: { type: Number, default: 0 },   // 25%
    jackpotRollover: { type: Number, default: 0 }, // carried from previous month
  },

  activeSubscribersAtDraw: { type: Number, default: 0 },
  poolContributionPerSub: { type: Number, default: 0 },

  winners: [winnerSchema],

  // Jackpot rollover flag
  jackpotUnclaimed: { type: Boolean, default: false },

  simulationResult: { type: mongoose.Schema.Types.Mixed, default: null },
  publishedAt: { type: Date, default: null },
  notes: { type: String },

}, { timestamps: true });

// Unique draw per month+year
drawSchema.index({ month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Draw', drawSchema);
