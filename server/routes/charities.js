const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const Charity = require('../models/Charity');

// GET /api/charities — public listing with search & filter
router.get('/', async (req, res) => {
  try {
    const { search, category, featured } = req.query;
    const query = { active: true };
    if (search) query.name = { $regex: search, $options: 'i' };
    if (category) query.category = category;
    if (featured === 'true') query.featured = true;

    const charities = await Charity.find(query).sort({ featured: -1, name: 1 });
    res.json({ success: true, count: charities.length, charities });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/charities/featured
router.get('/featured', async (req, res) => {
  try {
    const charities = await Charity.find({ active: true, featured: true }).limit(3);
    res.json({ success: true, charities });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/charities/:idOrSlug
router.get('/:idOrSlug', async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    const charity = await Charity.findOne({
      $or: [
        { _id: idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? idOrSlug : null },
        { slug: idOrSlug },
      ],
      active: true,
    });
    if (!charity) return res.status(404).json({ success: false, message: 'Charity not found.' });
    res.json({ success: true, charity });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin only routes below
// POST /api/charities
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const charity = await Charity.create(req.body);
    res.status(201).json({ success: true, charity });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/charities/:id
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const charity = await Charity.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!charity) return res.status(404).json({ success: false, message: 'Charity not found.' });
    res.json({ success: true, charity });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/charities/:id (soft delete)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Charity.findByIdAndUpdate(req.params.id, { active: false });
    res.json({ success: true, message: 'Charity deactivated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
