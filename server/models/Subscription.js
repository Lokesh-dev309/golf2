const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan: {
    type: String,
    enum: ['monthly', 'yearly'],
    required: true,
  },
  status: {
    type: String,
    enum: ['active', 'cancelled', 'expired', 'trialing'],
    default: 'active',
  },
  amount: { type: Number, required: true }, // in pence
  currency: { type: String, default: 'gbp' },
  stripeSubscriptionId: { type: String, default: null },
  stripeCustomerId: { type: String, default: null },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  renewedAt: { type: Date, default: null },
  cancelledAt: { type: Date, default: null },
  cancelReason: { type: String, default: null },

  // Prize pool & charity contributions from this subscription
  prizePoolContribution: { type: Number, default: 0 },
  charityContribution: { type: Number, default: 0 },
  charityPercentageAtTime: { type: Number, default: 10 },
  selectedCharityAtTime: { type: mongoose.Schema.Types.ObjectId, ref: 'Charity', default: null },

  isMockPayment: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);
