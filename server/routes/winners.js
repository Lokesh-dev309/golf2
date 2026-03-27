const router = require('express').Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { protect, adminOnly } = require('../middleware/auth');
const Draw = require('../models/Draw');
const User = require('../models/User');

// Configure multer
const uploadDir = path.join(__dirname, '..', 'uploads', 'proofs');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `proof-${req.user._id}-${Date.now()}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.pdf', '.webp'];
    if (allowed.includes(path.extname(file.originalname).toLowerCase())) cb(null, true);
    else cb(new Error('Only images and PDFs are allowed.'));
  },
});

// POST /api/winners/:drawId/upload — user uploads proof
router.post('/:drawId/upload', protect, upload.single('proof'), async (req, res) => {
  try {
    const draw = await Draw.findById(req.params.drawId);
    if (!draw) return res.status(404).json({ success: false, message: 'Draw not found.' });

    const winner = draw.winners.find(w => w.user.toString() === req.user._id.toString());
    if (!winner) return res.status(403).json({ success: false, message: 'You are not a winner in this draw.' });

    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded.' });

    winner.proofFile = `/uploads/proofs/${req.file.filename}`;
    winner.paymentStatus = 'proof_uploaded';
    await draw.save();

    res.json({ success: true, message: 'Proof uploaded successfully. Awaiting admin review.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/winners — admin: all winners
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const draws = await Draw.find({ status: 'published', 'winners.0': { $exists: true } })
      .populate('winners.user', 'name email')
      .sort({ year: -1, month: -1 });

    const allWinners = [];
    draws.forEach(draw => {
      draw.winners.forEach(w => {
        allWinners.push({
          drawId: draw._id,
          month: draw.month,
          year: draw.year,
          drawNumbers: draw.drawNumbers,
          winner: w,
        });
      });
    });

    res.json({ success: true, count: allWinners.length, winners: allWinners });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/winners/:drawId/:winnerId/verify — admin approve/reject
router.put('/:drawId/:winnerId/verify', protect, adminOnly, async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    if (!['approved', 'rejected'].includes(status))
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected.' });

    const draw = await Draw.findById(req.params.drawId);
    const winner = draw.winners.id(req.params.winnerId);
    if (!winner) return res.status(404).json({ success: false, message: 'Winner not found.' });

    winner.paymentStatus = status;
    winner.adminNote = adminNote || null;
    await draw.save();

    // Notify winner
    const msg = status === 'approved'
      ? `✅ Your winning proof has been approved! Payment is being processed.`
      : `❌ Your proof submission was rejected. Reason: ${adminNote || 'No reason given'}. Please resubmit.`;

    await User.findByIdAndUpdate(winner.user, {
      $push: {
        notifications: {
          $each: [{ message: msg, type: status === 'approved' ? 'success' : 'warning' }],
          $position: 0
        }
      }
    });

    res.json({ success: true, message: `Winner ${status}.` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/winners/:drawId/:winnerId/payout — admin marks as paid
router.put('/:drawId/:winnerId/payout', protect, adminOnly, async (req, res) => {
  try {
    const draw = await Draw.findById(req.params.drawId);
    const winner = draw.winners.id(req.params.winnerId);
    if (!winner) return res.status(404).json({ success: false, message: 'Winner not found.' });

    winner.paymentStatus = 'paid';
    winner.paidAt = new Date();
    await draw.save();

    await User.findByIdAndUpdate(winner.user, {
      paymentStatus: 'paid',
      $push: {
        notifications: {
          $each: [{ message: `💰 Your prize of £${(winner.prizeAmount / 100).toFixed(2)} has been paid!`, type: 'success' }],
          $position: 0
        }
      }
    });

    res.json({ success: true, message: 'Payout marked as complete.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
