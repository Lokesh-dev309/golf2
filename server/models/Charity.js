const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, required: true },
  location: { type: String },
  description: { type: String },
}, { _id: true });

const charitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Charity name is required'],
    trim: true,
    unique: true,
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: 2000,
  },
  shortDescription: {
    type: String,
    maxlength: 200,
  },
  category: {
    type: String,
    enum: ['health', 'environment', 'education', 'children', 'sports', 'community', 'animals', 'other'],
    default: 'other',
  },
  images: [{ type: String }],
  logo: { type: String },
  website: { type: String },
  country: { type: String, default: 'UK' },
  events: [eventSchema],
  featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  totalReceived: { type: Number, default: 0 },
  totalSubscribers: { type: Number, default: 0 },
  registrationNumber: { type: String },
}, { timestamps: true });

// Auto-generate slug from name
charitySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  next();
});

module.exports = mongoose.model('Charity', charitySchema);
