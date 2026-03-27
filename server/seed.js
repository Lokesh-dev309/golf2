require('dotenv').config();
const mongoose = require('mongoose');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;

    // ── Charities ──────────────────────────────────────────
    const now = new Date();
    const charities = [
      { name: 'Macmillan Cancer Support', slug: 'macmillan-cancer-support', description: 'Macmillan Cancer Support provides medical, emotional, practical and financial support to people living with cancer. We campaign for better policies and work to improve cancer care. We believe no one should face cancer alone.', shortDescription: 'Medical and emotional support for people living with cancer.', category: 'health', featured: true, active: true, country: 'UK', website: 'https://www.macmillan.org.uk', totalReceived: 0, totalSubscribers: 0, images: [], events: [{ _id: new mongoose.Types.ObjectId(), title: 'Charity Golf Day', date: new Date('2025-06-15'), location: 'St Andrews, Scotland', description: 'Annual golf day raising funds for cancer support services.' }], createdAt: now, updatedAt: now },
      { name: 'UNICEF UK', slug: 'unicef-uk', description: 'UNICEF works in the world\'s toughest places to reach the most disadvantaged children and adolescents. Across 190 countries and territories, we do whatever it takes to help children survive, thrive and fulfill their potential.', shortDescription: 'Protecting and supporting children in the world\'s toughest places.', category: 'children', featured: true, active: true, country: 'UK', website: 'https://www.unicef.org.uk', totalReceived: 0, totalSubscribers: 0, images: [], events: [{ _id: new mongoose.Types.ObjectId(), title: 'Golf for Children', date: new Date('2025-07-20'), location: 'Wentworth Club, Surrey', description: 'Exclusive golf charity event supporting children worldwide.' }], createdAt: now, updatedAt: now },
      { name: 'WWF UK', slug: 'wwf-uk', description: 'WWF is the world\'s leading independent conservation organization. Our mission is the conservation of nature and the reduction of the most pressing threats to the diversity of life on Earth. We work in 100 countries and are supported by 5 million members worldwide.', shortDescription: 'Conservation of nature and biodiversity worldwide.', category: 'environment', featured: false, active: true, country: 'UK', website: 'https://www.wwf.org.uk', totalReceived: 0, totalSubscribers: 0, images: [], events: [{ _id: new mongoose.Types.ObjectId(), title: 'Eco Golf Tournament', date: new Date('2025-08-10'), location: 'Royal Birkdale, Lancashire', description: 'Golf on pristine greens while supporting conservation efforts.' }], createdAt: now, updatedAt: now },
      { name: 'Age UK', slug: 'age-uk', description: 'Age UK is the UK\'s leading charity dedicated to helping everyone make the most of later life. We believe in a world where everyone can love later life. We provide a range of services and activities for older people.', shortDescription: 'Supporting older people to love later life.', category: 'community', featured: false, active: true, country: 'UK', website: 'https://www.ageuk.org.uk', totalReceived: 0, totalSubscribers: 0, images: [], events: [], createdAt: now, updatedAt: now },
      { name: 'Sport Relief', slug: 'sport-relief', description: 'Sport Relief is an initiative of Comic Relief. We use the power of sport and entertainment to bring the UK together to change lives and transform communities across the world.', shortDescription: 'Using sport to transform communities and change lives.', category: 'sports', featured: true, active: true, country: 'UK', website: 'https://www.sportrelief.com', totalReceived: 0, totalSubscribers: 0, images: [], events: [{ _id: new mongoose.Types.ObjectId(), title: 'Sport Relief Golf Classic', date: new Date('2025-05-18'), location: 'Sunningdale Golf Club', description: 'Celebrity golf day raising funds for Sport Relief projects.' }], createdAt: now, updatedAt: now },
      { name: 'British Red Cross', slug: 'british-red-cross', description: 'We help people in crisis in the UK and around the world. Whether it\'s a civil conflict, a natural disaster, or a medical emergency, we\'re there to help. We connect human kindness with human crisis.', shortDescription: 'Emergency support for people in crisis at home and abroad.', category: 'community', featured: false, active: true, country: 'UK', website: 'https://www.redcross.org.uk', totalReceived: 0, totalSubscribers: 0, images: [], events: [{ _id: new mongoose.Types.ObjectId(), title: 'Red Cross Golf Day', date: new Date('2025-09-05'), location: 'Gleneagles, Scotland', description: 'Golf charity event supporting global emergency response.' }], createdAt: now, updatedAt: now },
      { name: 'RNLI', slug: 'rnli', description: 'The Royal National Lifeboat Institution (RNLI) is the charity that saves lives at sea around the coasts of the UK and Ireland. Our lifeboat crews and lifeguards respond to emergencies 24 hours a day, 365 days a year.', shortDescription: 'Saving lives at sea around the coasts of the UK and Ireland.', category: 'community', featured: false, active: true, country: 'UK', website: 'https://rnli.org', totalReceived: 0, totalSubscribers: 0, images: [], events: [], createdAt: now, updatedAt: now },
      { name: 'Dogs Trust', slug: 'dogs-trust', description: 'Dogs Trust is the UK\'s largest dog welfare charity. We never put a healthy dog down. We rescue, rehabilitate and rehome dogs in need. We also campaign for better legislation to protect dogs and run education programmes.', shortDescription: 'The UK\'s largest dog welfare charity — we never put a healthy dog down.', category: 'animals', featured: false, active: true, country: 'UK', website: 'https://www.dogstrust.org.uk', totalReceived: 0, totalSubscribers: 0, images: [], events: [{ _id: new mongoose.Types.ObjectId(), title: 'Paws & Putts Golf Day', date: new Date('2025-10-12'), location: 'Royal Lytham & St Annes', description: 'Bring your four-legged friend and support dog welfare.' }], createdAt: now, updatedAt: now },
    ];

    const charityColl = db.collection('charities');
    for (const c of charities) {
      await charityColl.updateOne({ slug: c.slug }, { $set: c }, { upsert: true });
    }
    console.log(`✅ Seeded ${charities.length} charities`);

    // Get Macmillan ID for test user
    const macmillan = await charityColl.findOne({ slug: 'macmillan-cancer-support' });
    const unicef = await charityColl.findOne({ slug: 'unicef-uk' });
    const wwf = await charityColl.findOne({ slug: 'wwf-uk' });
    const sportRelief = await charityColl.findOne({ slug: 'sport-relief' });

    // ── Users ──────────────────────────────────────────────
    const bcrypt = require('bcryptjs');
    const userColl = db.collection('users');

    const adminEmail = 'admin@golfcharity.com';
    const existingAdmin = await userColl.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const hash = await bcrypt.hash('Admin@123456', 10);
      await userColl.insertOne({
        name: 'Admin',
        email: adminEmail,
        password: hash,
        role: 'admin',
        subscriptionStatus: 'active',
        subscriptionPlan: 'yearly',
        subscriptionExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        charityPercentage: 10,
        selectedCharity: null,
        scores: [],
        totalWon: 0,
        paymentStatus: 'none',
        notifications: [],
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });
      console.log('✅ Admin user created: admin@golfcharity.com / Admin@123456');
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    // ── Test Players ─────────────────────────────────────────
    const testPlayers = [
      {
        name: 'Alex Thompson',
        email: 'player@golfcharity.com',
        password: 'Player@123456',
        subscriptionPlan: 'monthly',
        subscriptionStatus: 'active',
        selectedCharity: macmillan?._id || null,
        charityPercentage: 15,
        scores: [
          { _id: new mongoose.Types.ObjectId(), value: 32, date: new Date('2025-03-20') },
          { _id: new mongoose.Types.ObjectId(), value: 28, date: new Date('2025-03-13') },
          { _id: new mongoose.Types.ObjectId(), value: 35, date: new Date('2025-03-06') },
          { _id: new mongoose.Types.ObjectId(), value: 27, date: new Date('2025-02-27') },
          { _id: new mongoose.Types.ObjectId(), value: 31, date: new Date('2025-02-20') },
        ],
        welcomeMsg: "Welcome to GolfCharity, Alex! Your scores are loaded and you're draw-eligible.",
      },
      {
        name: 'Ravi Sharma',
        email: 'ravi.sharma@golfcharity.com',
        password: 'Player@123456',
        subscriptionPlan: 'yearly',
        subscriptionStatus: 'active',
        selectedCharity: unicef?._id || null,
        charityPercentage: 20,
        scores: [
          { _id: new mongoose.Types.ObjectId(), value: 22, date: new Date('2025-03-19') },
          { _id: new mongoose.Types.ObjectId(), value: 25, date: new Date('2025-03-12') },
          { _id: new mongoose.Types.ObjectId(), value: 19, date: new Date('2025-03-05') },
          { _id: new mongoose.Types.ObjectId(), value: 23, date: new Date('2025-02-26') },
          { _id: new mongoose.Types.ObjectId(), value: 21, date: new Date('2025-02-19') },
        ],
        welcomeMsg: "Welcome to GolfCharity, Ravi! Great scores — you're in the next draw.",
      },
      {
        name: 'Sophie Williams',
        email: 'sophie.williams@golfcharity.com',
        password: 'Player@123456',
        subscriptionPlan: 'monthly',
        subscriptionStatus: 'active',
        selectedCharity: wwf?._id || null,
        charityPercentage: 10,
        scores: [
          { _id: new mongoose.Types.ObjectId(), value: 38, date: new Date('2025-03-18') },
          { _id: new mongoose.Types.ObjectId(), value: 40, date: new Date('2025-03-11') },
          { _id: new mongoose.Types.ObjectId(), value: 36, date: new Date('2025-03-04') },
          { _id: new mongoose.Types.ObjectId(), value: 33, date: new Date('2025-02-25') },
          { _id: new mongoose.Types.ObjectId(), value: 39, date: new Date('2025-02-18') },
        ],
        welcomeMsg: "Welcome to GolfCharity, Sophie! You're all set for the monthly draw.",
      },
      {
        name: 'Marcus Chen',
        email: 'marcus.chen@golfcharity.com',
        password: 'Player@123456',
        subscriptionPlan: 'yearly',
        subscriptionStatus: 'active',
        selectedCharity: sportRelief?._id || null,
        charityPercentage: 25,
        scores: [
          { _id: new mongoose.Types.ObjectId(), value: 15, date: new Date('2025-03-17') },
          { _id: new mongoose.Types.ObjectId(), value: 18, date: new Date('2025-03-10') },
          { _id: new mongoose.Types.ObjectId(), value: 14, date: new Date('2025-03-03') },
          { _id: new mongoose.Types.ObjectId(), value: 17, date: new Date('2025-02-24') },
          { _id: new mongoose.Types.ObjectId(), value: 16, date: new Date('2025-02-17') },
        ],
        welcomeMsg: "Welcome to GolfCharity, Marcus! You've got the lowest handicap — good luck in the draw!",
      },
    ];

    for (const player of testPlayers) {
      const existing = await userColl.findOne({ email: player.email });
      if (!existing) {
        const hash = await bcrypt.hash(player.password, 10);
        await userColl.insertOne({
          name: player.name,
          email: player.email,
          password: hash,
          role: 'user',
          subscriptionStatus: player.subscriptionStatus,
          subscriptionPlan: player.subscriptionPlan,
          subscriptionExpiry: player.subscriptionPlan === 'yearly'
            ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          selectedCharity: player.selectedCharity,
          charityPercentage: player.charityPercentage,
          scores: player.scores,
          totalWon: 0,
          paymentStatus: 'none',
          notifications: [{
            _id: new mongoose.Types.ObjectId(),
            message: player.welcomeMsg,
            type: 'success',
            read: false,
            createdAt: now,
          }],
          isActive: true,
          createdAt: now,
          updatedAt: now,
        });
        console.log(`✅ Test player created: ${player.email} / Player@123456`);
      } else {
        console.log(`ℹ️  Player already exists: ${player.email}`);
      }
    }

    console.log('\n🎉 Seed complete!\n');
    console.log('Admin  → admin@golfcharity.com  / Admin@123456');
    console.log('Player → player@golfcharity.com / Player@123456');
    console.log('Player → ravi.sharma@golfcharity.com / Player@123456');
    console.log('Player → sophie.williams@golfcharity.com / Player@123456');
    console.log('Player → marcus.chen@golfcharity.com / Player@123456');
    process.exit(0);

  } catch (err) {
    console.error('❌ Seed error:', err.message || err);
    process.exit(1);
  }
}

seed();
