const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const User = require('../models/User');
const Draw = require('../models/Draw');
const Charity = require('../models/Charity');
const Subscription = require('../models/Subscription');

// GET /api/admin/stats — overview stats
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [totalUsers, activeUsers, totalDraws, totalCharities, subs] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ subscriptionStatus: 'active' }),
      Draw.countDocuments({ status: 'published' }),
      Charity.countDocuments({ active: true }),
      Subscription.find({ status: 'active' }),
    ]);

    const totalRevenue = subs.reduce((sum, s) => sum + s.amount, 0);
    const totalPrizePool = subs.reduce((sum, s) => sum + s.prizePoolContribution, 0);
    const totalCharity = subs.reduce((sum, s) => sum + s.charityContribution, 0);

    res.json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        totalDraws,
        totalCharities,
        totalRevenue,
        totalPrizePool,
        totalCharity,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/users — list all users with pagination
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const search = req.query.search || '';
    const query = search
      ? { $or: [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }] }
      : {};

    const [users, total] = await Promise.all([
      User.find(query).populate('selectedCharity', 'name').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      User.countDocuments(query),
    ]);

    res.json({ success: true, users, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/users/:id
router.get('/users/:id', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('selectedCharity', 'name');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    const subs = await Subscription.find({ user: user._id }).sort({ createdAt: -1 });
    res.json({ success: true, user, subscriptions: subs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/admin/users/:id — edit user
router.put('/users/:id', protect, adminOnly, async (req, res) => {
  try {
    const allowed = ['name', 'email', 'role', 'subscriptionStatus', 'subscriptionPlan', 'subscriptionExpiry', 'isActive'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/admin/users/:id/scores — admin edit user scores
router.put('/users/:id/scores', protect, adminOnly, async (req, res) => {
  try {
    const { scores } = req.body; // array of {value, date}
    const user = await User.findById(req.params.id);
    user.scores = scores.slice(0, 5).map(s => ({ value: Number(s.value), date: new Date(s.date) }));
    await user.save();
    res.json({ success: true, scores: user.scores });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/admin/users/:id — deactivate
router.delete('/users/:id', protect, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isActive: false, subscriptionStatus: 'inactive' });
    res.json({ success: true, message: 'User deactivated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/reports/draws
router.get('/reports/draws', protect, adminOnly, async (req, res) => {
  try {
    const draws = await Draw.find({ status: 'published' })
      .sort({ year: -1, month: -1 })
      .populate('winners.user', 'name email');
    res.json({ success: true, draws });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/reports/charities
router.get('/reports/charities', protect, adminOnly, async (req, res) => {
  try {
    const stats = await Subscription.aggregate([
      { $group: { _id: '$selectedCharityAtTime', total: { $sum: '$charityContribution' }, count: { $sum: 1 } } },
      { $lookup: { from: 'charities', localField: '_id', foreignField: '_id', as: 'charity' } },
      { $unwind: { path: '$charity', preserveNullAndEmptyArrays: true } },
      { $sort: { total: -1 } },
    ]);
    res.json({ success: true, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/subscribers — all users with subscription info
router.get('/subscribers', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ role: 'user' })
      .select('_id name email subscriptionStatus subscriptionPlan subscriptionExpiry createdAt isActive')
      .sort({ createdAt: -1 });
    res.json({ success: true, subscribers: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/player-draw — run a gift draw among eligible players
// Winner is selected using a random number between the min and max average scores of all eligible players
router.post('/player-draw', protect, adminOnly, async (req, res) => {
  try {
    const { giftDescription } = req.body;

    // Eligible = active subscribers who have at least 1 score
    const eligible = await User.find({
      role: 'user',
      subscriptionStatus: 'active',
      isActive: true,
      'scores.0': { $exists: true },
    }).select('_id name email scores subscriptionPlan');

    if (eligible.length === 0) {
      return res.status(400).json({ success: false, message: 'No eligible players found. Players must have an active subscription and at least one score.' });
    }

    // Calculate each player's average score
    const playersWithAvg = eligible.map(player => {
      const avg = player.scores.reduce((sum, s) => sum + s.value, 0) / player.scores.length;
      return {
        _id: player._id,
        name: player.name,
        email: player.email,
        subscriptionPlan: player.subscriptionPlan,
        scoresCount: player.scores.length,
        averageScore: parseFloat(avg.toFixed(2)),
      };
    });

    // Generate a random number between the overall min average and max average
    const scores = playersWithAvg.map(p => p.averageScore);
    const minAvg = Math.min(...scores);
    const maxAvg = Math.max(...scores);
    const randomNumber = parseFloat((Math.random() * (maxAvg - minAvg) + minAvg).toFixed(2));

    // Find winner — player whose average score is closest to the random number
    let winner = playersWithAvg[0];
    let minDiff = Math.abs(playersWithAvg[0].averageScore - randomNumber);
    for (const player of playersWithAvg) {
      const diff = Math.abs(player.averageScore - randomNumber);
      if (diff < minDiff) {
        minDiff = diff;
        winner = player;
      }
    }

    // Notify the winner
    await User.findByIdAndUpdate(winner._id, {
      $push: {
        notifications: {
          $each: [{
            message: `🎁 Congratulations! You won the admin gift draw! ${giftDescription ? `Gift: ${giftDescription}` : ''} The lucky number was ${randomNumber}.`,
            type: 'success',
            read: false,
            createdAt: new Date(),
          }],
          $position: 0,
        }
      }
    });

    res.json({
      success: true,
      draw: {
        randomNumber,
        minAvg,
        maxAvg,
        giftDescription: giftDescription || null,
        totalEligible: eligible.length,
        winner,
        allPlayers: playersWithAvg,
        conductedAt: new Date(),
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

