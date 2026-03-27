const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const Draw = require('../models/Draw');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const {
  generateRandomDraw,
  generateAlgorithmicDraw,
  calculatePrizePool,
  findWinners,
} = require('../utils/drawEngine');

// GET /api/draws — list all draws (public — only published)
router.get('/', async (req, res) => {
  try {
    const query = req.query.all === 'true' ? {} : { status: 'published' };
    const draws = await Draw.find(query)
      .sort({ year: -1, month: -1 })
      .populate('winners.user', 'name email')
      .limit(12);
    res.json({ success: true, draws });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/draws/current — latest published draw
router.get('/current', async (req, res) => {
  try {
    const draw = await Draw.findOne({ status: 'published' })
      .sort({ year: -1, month: -1 })
      .populate('winners.user', 'name');
    res.json({ success: true, draw });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/draws/:id
router.get('/:id', async (req, res) => {
  try {
    const draw = await Draw.findById(req.params.id).populate('winners.user', 'name email');
    if (!draw) return res.status(404).json({ success: false, message: 'Draw not found.' });
    res.json({ success: true, draw });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin: POST /api/draws — create a new draw
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { month, year, drawType, algorithmMode, notes } = req.body;
    const mth = month || new Date().getMonth() + 1;
    const yr = year || new Date().getFullYear();

    const existing = await Draw.findOne({ month: mth, year: yr });
    if (existing) return res.status(409).json({ success: false, message: 'Draw for this month already exists.' });

    // Calculate prize pool
    const activeCount = await User.countDocuments({ subscriptionStatus: 'active' });
    const poolPerSub = 299; // ~£2.99 per sub goes to prize pool (mock)
    const totalPool = activeCount * poolPerSub;

    // Get jackpot rollover from last draw
    const lastDraw = await Draw.findOne({ status: 'published', jackpotUnclaimed: true }).sort({ year: -1, month: -1 });
    const jackpotRollover = lastDraw ? lastDraw.prizePool.tier5 : 0;

    const prizePool = calculatePrizePool(totalPool, jackpotRollover);

    const draw = await Draw.create({
      month: mth,
      year: yr,
      drawType: drawType || 'random',
      algorithmMode: algorithmMode || 'most-frequent',
      notes,
      prizePool,
      activeSubscribersAtDraw: activeCount,
      poolContributionPerSub: poolPerSub,
    });

    res.status(201).json({ success: true, draw });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Admin: POST /api/draws/:id/simulate
router.post('/:id/simulate', protect, adminOnly, async (req, res) => {
  try {
    const draw = await Draw.findById(req.params.id);
    if (!draw) return res.status(404).json({ success: false, message: 'Draw not found.' });

    // Generate numbers
    let numbers;
    if (draw.drawType === 'algorithmic') {
      numbers = await generateAlgorithmicDraw(draw.algorithmMode);
    } else {
      numbers = generateRandomDraw();
    }

    // Find winners
    const winnersByTier = await findWinners(numbers);

    const summary = {
      drawNumbers: numbers,
      winners5: winnersByTier['5-match'].map(w => ({ userId: w.user._id, name: w.user.name, matched: w.matchedNumbers })),
      winners4: winnersByTier['4-match'].map(w => ({ userId: w.user._id, name: w.user.name, matched: w.matchedNumbers })),
      winners3: winnersByTier['3-match'].map(w => ({ userId: w.user._id, name: w.user.name, matched: w.matchedNumbers })),
      prizeBreakdown: draw.prizePool,
      totalParticipants: await User.countDocuments({ subscriptionStatus: 'active', 'scores.0': { $exists: true } }),
    };

    draw.simulationResult = summary;
    draw.status = 'simulated';
    await draw.save();

    res.json({ success: true, simulation: summary });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin: POST /api/draws/:id/publish
router.post('/:id/publish', protect, adminOnly, async (req, res) => {
  try {
    const draw = await Draw.findById(req.params.id);
    if (!draw) return res.status(404).json({ success: false, message: 'Draw not found.' });
    if (draw.status === 'published')
      return res.status(400).json({ success: false, message: 'Draw already published.' });

    // Generate or use simulated numbers
    let numbers = draw.simulationResult?.drawNumbers;
    if (!numbers) {
      numbers = draw.drawType === 'algorithmic'
        ? await generateAlgorithmicDraw(draw.algorithmMode)
        : generateRandomDraw();
    }

    draw.drawNumbers = numbers;
    const winnersByTier = await findWinners(numbers);

    // Calculate per-winner prize amounts
    const winners = [];
    const tiers = [
      { key: '5-match', pool: draw.prizePool.tier5 },
      { key: '4-match', pool: draw.prizePool.tier4 },
      { key: '3-match', pool: draw.prizePool.tier3 },
    ];

    for (const { key, pool } of tiers) {
      const tier = winnersByTier[key];
      const prizeEach = tier.length > 0 ? Math.floor(pool / tier.length) : 0;
      for (const { user, matchedNumbers } of tier) {
        winners.push({
          user: user._id,
          matchType: key,
          matchedNumbers,
          prizeAmount: prizeEach,
          paymentStatus: 'pending',
        });
        // Notify user
        await User.findByIdAndUpdate(user._id, {
          $push: {
            notifications: {
              $each: [{
                message: `🎉 You matched ${key} in the ${draw.month}/${draw.year} draw! Prize: £${(prizeEach / 100).toFixed(2)}. Please upload your proof.`,
                type: 'draw',
              }],
              $position: 0
            }
          },
          $inc: { totalWon: prizeEach },
        });
      }
    }

    draw.winners = winners;
    draw.jackpotUnclaimed = winnersByTier['5-match'].length === 0;
    draw.status = 'published';
    draw.publishedAt = new Date();
    await draw.save();

    // Notify all active subscribers about results
    const allActive = await User.find({ subscriptionStatus: 'active' });
    const bulkOps = allActive.map(u => ({
      updateOne: {
        filter: { _id: u._id },
        update: {
          $push: {
            notifications: {
              $each: [{
                message: `🏌️ Draw results for ${draw.month}/${draw.year} are now live! Draw numbers: ${numbers.join(', ')}`,
                type: 'draw',
              }],
              $position: 0
            }
          }
        }
      }
    }));
    if (bulkOps.length) await User.bulkWrite(bulkOps);

    res.json({ success: true, draw, winnersCount: winners.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
