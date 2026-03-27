const router = require('express').Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// GET /api/users/me
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('selectedCharity', 'name slug logo description');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/users/me — update profile
router.put('/me', protect, async (req, res) => {
  try {
    const allowed = ['name', 'country', 'handicap', 'avatar'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true })
      .populate('selectedCharity', 'name slug logo');
    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/users/me/charity — select charity + percentage
router.put('/me/charity', protect, async (req, res) => {
  try {
    const { charityId, charityPercentage } = req.body;
    if (!charityId) return res.status(400).json({ success: false, message: 'Charity ID required.' });

    const pct = Math.min(100, Math.max(10, Number(charityPercentage) || 10));
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { selectedCharity: charityId, charityPercentage: pct },
      { new: true }
    ).populate('selectedCharity', 'name slug logo description');

    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET /api/users/me/scores
router.get('/me/scores', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('scores');
    res.json({ success: true, scores: user.scores });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/users/me/scores — add score (rolling 5)
router.post('/me/scores', protect, async (req, res) => {
  try {
    const { value, date } = req.body;
    const scoreVal = Number(value);
    if (!scoreVal || scoreVal < 1 || scoreVal > 45)
      return res.status(400).json({ success: false, message: 'Score must be between 1 and 45.' });

    const user = await User.findById(req.user._id);
    const scoreDate = date ? new Date(date) : new Date();

    user.addScore(scoreVal, scoreDate);

    // Add notification if now have 5 scores (draw eligible)
    if (user.scores.length === 5) {
      user.notifications.unshift({
        message: 'You now have 5 scores entered — you\'re eligible for the next draw!',
        type: 'success',
      });
    }

    await user.save();
    res.json({ success: true, scores: user.scores, message: 'Score added successfully.' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/users/me/scores/:scoreId
router.delete('/me/scores/:scoreId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const before = user.scores.length;
    user.scores = user.scores.filter(s => s._id.toString() !== req.params.scoreId);
    if (user.scores.length === before)
      return res.status(404).json({ success: false, message: 'Score not found.' });
    await user.save();
    res.json({ success: true, scores: user.scores, message: 'Score deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/users/me/scores/:scoreId — edit score
router.put('/me/scores/:scoreId', protect, async (req, res) => {
  try {
    const { value, date } = req.body;
    const user = await User.findById(req.user._id);
    const score = user.scores.id(req.params.scoreId);
    if (!score) return res.status(404).json({ success: false, message: 'Score not found.' });

    if (value !== undefined) {
      const v = Number(value);
      if (v < 1 || v > 45) return res.status(400).json({ success: false, message: 'Score must be 1-45.' });
      score.value = v;
    }
    if (date) score.date = new Date(date);
    await user.save();
    res.json({ success: true, scores: user.scores });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/users/me/password
router.put('/me/password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    const valid = await user.comparePassword(currentPassword);
    if (!valid) return res.status(401).json({ success: false, message: 'Current password incorrect.' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
