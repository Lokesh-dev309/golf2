const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const scoreSchema = new mongoose.Schema({
  value: {
    type: Number,
    required: true,
    min: 1,
    max: 45,
  },
  date: {
    type: Date,
    required: true,
    default: Date.now,
  },
}, { _id: true, timestamps: false });

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: 100,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },

  // Subscription
  subscriptionStatus: {
    type: String,
    enum: ['active', 'inactive', 'cancelled', 'lapsed', 'trialing'],
    default: 'inactive',
  },
  subscriptionPlan: {
    type: String,
    enum: ['monthly', 'yearly', null],
    default: null,
  },
  subscriptionStartDate: Date,
  subscriptionExpiry: Date,
  stripeCustomerId: { type: String, default: null },
  stripeSubscriptionId: { type: String, default: null },

  // Charity
  selectedCharity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Charity',
    default: null,
  },
  charityPercentage: {
    type: Number,
    default: 10,
    min: 10,
    max: 100,
  },

  // Golf Scores — max 5, rolling (newest replaces oldest)
  scores: {
    type: [scoreSchema],
    validate: {
      validator: function (arr) { return arr.length <= 5; },
      message: 'Maximum of 5 scores allowed',
    },
    default: [],
  },

  // Winnings
  totalWon: { type: Number, default: 0 },
  paymentStatus: {
    type: String,
    enum: ['none', 'pending', 'paid'],
    default: 'none',
  },

  // Notifications
  notifications: [{
    message: String,
    type: { type: String, enum: ['info', 'success', 'warning', 'draw'], default: 'info' },
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  }],

  // Profile
  avatar: { type: String, default: null },
  country: { type: String, default: null },
  handicap: { type: Number, default: null },

  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date, default: null },
  refreshToken: { type: String, select: false },

}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Add a score — rolling 5 logic
userSchema.methods.addScore = function (value, date) {
  const newScore = { value, date: date || new Date() };
  this.scores.unshift(newScore); // add to front (most recent first)
  if (this.scores.length > 5) {
    this.scores = this.scores.slice(0, 5); // keep latest 5 only
  }
};

// Get unread notification count
userSchema.virtual('unreadNotificationCount').get(function () {
  return this.notifications.filter(n => !n.read).length;
});

module.exports = mongoose.model('User', userSchema);
