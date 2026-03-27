/**
 * Draw Engine
 * Generates draw numbers and matches user scores
 */
const User = require('../models/User');

const SCORE_MIN = 1;
const SCORE_MAX = 45;
const DRAW_COUNT = 5;

/**
 * Random draw — 5 unique numbers in 1..45 range
 */
function generateRandomDraw() {
  const numbers = new Set();
  while (numbers.size < DRAW_COUNT) {
    numbers.add(Math.floor(Math.random() * (SCORE_MAX - SCORE_MIN + 1)) + SCORE_MIN);
  }
  return Array.from(numbers).sort((a, b) => a - b);
}

/**
 * Algorithmic draw — weighted by score frequency across all subscribers
 * mode: 'most-frequent' or 'least-frequent'
 */
async function generateAlgorithmicDraw(mode = 'most-frequent') {
  const users = await User.find({ subscriptionStatus: 'active', 'scores.0': { $exists: true } });

  // Build frequency map
  const freq = {};
  for (let n = SCORE_MIN; n <= SCORE_MAX; n++) freq[n] = 0;
  users.forEach(u => u.scores.forEach(s => { freq[s.value] = (freq[s.value] || 0) + 1; }));

  // Sort entries by frequency
  const sorted = Object.entries(freq).sort((a, b) =>
    mode === 'most-frequent' ? b[1] - a[1] : a[1] - b[1]
  );

  // Build weighted pool (top 15 numbers get priority)
  const pool = [];
  sorted.slice(0, 15).forEach(([num, count], i) => {
    const weight = Math.max(1, 15 - i);
    for (let w = 0; w < weight; w++) pool.push(Number(num));
  });

  // Add remaining numbers with weight 1
  sorted.slice(15).forEach(([num]) => pool.push(Number(num)));

  // Pick 5 unique from weighted pool
  const picked = new Set();
  let attempts = 0;
  while (picked.size < DRAW_COUNT && attempts < 1000) {
    const idx = Math.floor(Math.random() * pool.length);
    picked.add(pool[idx]);
    attempts++;
  }
  // Fallback to random if not enough
  while (picked.size < DRAW_COUNT) {
    picked.add(Math.floor(Math.random() * SCORE_MAX) + 1);
  }

  return Array.from(picked).sort((a, b) => a - b);
}

/**
 * Match a user's scores against draw numbers
 * Returns matchType: '5-match' | '4-match' | '3-match' | null
 */
function matchUserScores(userScores, drawNumbers) {
  const userVals = userScores.map(s => s.value);
  const drawSet = new Set(drawNumbers);
  const matched = userVals.filter(v => drawSet.has(v));
  const matchedNumbers = [...new Set(matched)];

  if (matchedNumbers.length >= 5) return { matchType: '5-match', matchedNumbers };
  if (matchedNumbers.length === 4) return { matchType: '4-match', matchedNumbers };
  if (matchedNumbers.length === 3) return { matchType: '3-match', matchedNumbers };
  return { matchType: null, matchedNumbers };
}

/**
 * Calculate prize pool tiers from total pool + rollover
 */
function calculatePrizePool(totalPool, jackpotRollover = 0) {
  return {
    total: totalPool,
    jackpotRollover,
    tier5: totalPool * 0.40 + jackpotRollover,
    tier4: totalPool * 0.35,
    tier3: totalPool * 0.25,
  };
}

/**
 * Find all winners for a given draw
 */
async function findWinners(drawNumbers) {
  const activeUsers = await User.find({
    subscriptionStatus: 'active',
    'scores.0': { $exists: true },
  }).populate('selectedCharity', 'name');

  const winners = { '5-match': [], '4-match': [], '3-match': [] };

  activeUsers.forEach(user => {
    const { matchType, matchedNumbers } = matchUserScores(user.scores, drawNumbers);
    if (matchType) {
      winners[matchType].push({ user, matchedNumbers });
    }
  });

  return winners;
}

module.exports = {
  generateRandomDraw,
  generateAlgorithmicDraw,
  matchUserScores,
  calculatePrizePool,
  findWinners,
};
