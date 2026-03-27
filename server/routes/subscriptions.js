const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const User = require('../models/User');
const Subscription = require('../models/Subscription');

// POST /api/subscriptions/checkout — mock Stripe checkout
router.post('/checkout', protect, async (req, res) => {
  try {
    const { plan } = req.body;
    if (!['monthly', 'yearly'].includes(plan))
      return res.status(400).json({ success: false, message: 'Invalid plan. Choose monthly or yearly.' });

    const now = new Date();
    const expiry = new Date(now);
    if (plan === 'monthly') expiry.setMonth(expiry.getMonth() + 1);
    else expiry.setFullYear(expiry.getFullYear() + 1);

    const amount = plan === 'monthly' ? 999 : 9990; // pence
    const prizePoolContrib = Math.floor(amount * 0.30);
    const charityContrib = Math.floor(amount * (req.user.charityPercentage / 100));

    // Create subscription record
    const sub = await Subscription.create({
      user: req.user._id,
      plan,
      status: 'active',
      amount,
      startDate: now,
      endDate: expiry,
      prizePoolContribution: prizePoolContrib,
      charityContribution: charityContrib,
      charityPercentageAtTime: req.user.charityPercentage,
      selectedCharityAtTime: req.user.selectedCharity,
      isMockPayment: true,
    });

    // Update user
    await User.findByIdAndUpdate(req.user._id, {
      subscriptionStatus: 'active',
      subscriptionPlan: plan,
      subscriptionStartDate: now,
      subscriptionExpiry: expiry,
      $push: {
        notifications: {
          $each: [{
            message: `✅ Your ${plan} subscription is now active! You're in the next draw. Valid until ${expiry.toLocaleDateString('en-GB')}.`,
            type: 'success',
          }],
          $position: 0
        }
      }
    });

    res.json({
      success: true,
      message: 'Subscription activated successfully.',
      subscription: sub,
      expiresAt: expiry,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/subscriptions/status
router.get('/status', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('subscriptionStatus subscriptionPlan subscriptionExpiry');
    const latestSub = await Subscription.findOne({ user: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ success: true, ...user.toObject(), latestSubscription: latestSub });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/subscriptions/cancel
router.post('/cancel', protect, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      subscriptionStatus: 'cancelled',
      $push: {
        notifications: {
          $each: [{
            message: 'Your subscription has been cancelled. You\'ll retain access until your current period ends.',
            type: 'warning',
          }],
          $position: 0
        }
      }
    });
    await Subscription.findOneAndUpdate(
      { user: req.user._id, status: 'active' },
      { status: 'cancelled', cancelledAt: new Date() },
      { sort: { createdAt: -1 } }
    );
    res.json({ success: true, message: 'Subscription cancelled.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/subscriptions/history
router.get('/history', protect, async (req, res) => {
  try {
    const history = await Subscription.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('selectedCharityAtTime', 'name');
    res.json({ success: true, history });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
