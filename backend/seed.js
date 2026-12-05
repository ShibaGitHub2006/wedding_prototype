require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const User = require('./models/User');
const Wedding = require('./models/Wedding');
const Venue = require('./models/Venue');
const Vendor = require('./models/Vendor');
const Guest = require('./models/Guest');
const Schedule = require('./models/Schedule');
const Payment = require('./models/Payment');
const Notification = require('./models/Notification');

const DEMO_PASSWORD = 'password123';

const DEMO_USERS = [
  {
    name: 'System Admin',
    email: 'admin@wedding.com',
    phone: '9000000001',
    role: 'Admin'
  },
  {
    name: 'Priya Sharma (Organizer)',
    email: 'organizer@wedding.com',
    phone: '9000000002',
    role: 'Event Organizer'
  },
  {
    name: 'Rahul Verma (Guest)',
    email: 'guest@wedding.com',
    phone: '9000000003',
    role: 'Guest'
  },
  {
    name: 'Royal Caterers (Vendor)',
    email: 'vendor@wedding.com',
    phone: '9000000004',
    role: 'Vendor'
  }
];

async function seed() {
  await connectDB();

  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10);
  const userMap = {};

  for (const u of DEMO_USERS) {
    let user = await User.findOne({ email: u.email });
    if (!user) {
      user = await User.create({ ...u, password: hashedPassword });
    }
    userMap[u.role] = user;
  }

  const organizer = userMap['Event Organizer'];

  // 2 Venues: 1 Available, 1 Unavailable
  const venueSeeds = [
    {
      venueName: 'Grand Palace Hall',
      location: 'Jaipur, Rajasthan',
      capacity: 400,
      availability: 'Available',
      price: 150000
    },
    {
      venueName: 'Lakeside Pavilion',
      location: 'Udaipur, Rajasthan',
      capacity: 250,
      availability: 'Unavailable',
      price: 120000
    }
  ];

  for (const v of venueSeeds) {
    await Venue.findOneAndUpdate(
      { venueName: v.venueName },
      { $setOnInsert: v },
      { upsert: true, new: true }
    );
  }

  // 1 Sample Wedding
  let wedding = await Wedding.findOne({ weddingName: 'Aarav & Ananya Wedding' });
  if (!wedding) {
    wedding = await Wedding.create({
      weddingName: 'Aarav & Ananya Wedding',
      weddingDate: '2026-12-15',
      venue: 'Grand Palace Hall',
      description: 'Traditional two-day wedding ceremony and reception.',
      totalBudget: 500000,
      createdBy: organizer._id
    });
  }

  // 2 Vendors (both matching demo Vendor's email or contact, assigned to sample wedding)
  let primaryVendor = await Vendor.findOne({
    weddingId: wedding._id,
    vendorName: 'Royal Caterers',
    contactDetails: 'vendor@wedding.com'
  });
  if (!primaryVendor) {
    primaryVendor = await Vendor.create({
      weddingId: wedding._id,
      vendorName: 'Royal Caterers',
      serviceType: 'Catering',
      contactDetails: 'vendor@wedding.com',
      charges: 120000,
      status: 'Confirmed'
    });
  }

  const secondVendor = await Vendor.findOne({
    weddingId: wedding._id,
    vendorName: 'Royal Florals',
    contactDetails: 'vendor@wedding.com'
  });
  if (!secondVendor) {
    await Vendor.create({
      weddingId: wedding._id,
      vendorName: 'Royal Florals',
      serviceType: 'Decoration',
      contactDetails: 'vendor@wedding.com',
      charges: 60000,
      status: 'Pending'
    });
  }

  // 2 Guests (1 matching demo Guest's email)
  let demoGuest = await Guest.findOne({
    weddingId: wedding._id,
    contactDetails: 'guest@wedding.com'
  });
  if (!demoGuest) {
    demoGuest = await Guest.create({
      guestName: 'Rahul Verma',
      contactDetails: 'guest@wedding.com',
      weddingId: wedding._id,
      numberOfGuests: 2
    });
  }

  const secondGuest = await Guest.findOne({
    weddingId: wedding._id,
    contactDetails: 'neha.kapoor@example.com'
  });
  if (!secondGuest) {
    await Guest.create({
      guestName: 'Neha Kapoor',
      contactDetails: 'neha.kapoor@example.com',
      weddingId: wedding._id,
      numberOfGuests: 3
    });
  }

  // 1 Schedule entry
  const existingSchedule = await Schedule.findOne({
    date: '2026-12-15',
    time: '18:00',
    venue: 'Grand Palace Hall'
  });
  if (!existingSchedule) {
    await Schedule.create({
      weddingId: wedding._id,
      eventName: 'Sangeet & Dinner',
      date: '2026-12-15',
      time: '18:00',
      venue: 'Grand Palace Hall',
      description: 'Evening music, dance performances, and dinner.'
    });
  }

  // 1 Payment
  const existingPayment = await Payment.findOne({
    weddingId: wedding._id,
    expenseType: 'Catering Advance',
    vendorId: primaryVendor._id
  });
  if (!existingPayment) {
    await Payment.create({
      weddingId: wedding._id,
      expenseType: 'Catering Advance',
      vendorId: primaryVendor._id,
      amount: 50000,
      paymentDetails: 'NEFT Ref #TXN1001 - 40% advance paid'
    });
  }

  // 1 Delivered Invitation
  const existingNotif = await Notification.findOne({
    guestId: demoGuest._id,
    notificationType: 'Invitation'
  });
  if (!existingNotif) {
    await Notification.create({
      guestId: demoGuest._id,
      notificationType: 'Invitation',
      message: 'You are cordially invited to Aarav & Ananya Wedding at Grand Palace Hall on 2026-12-15.',
      status: 'Delivered',
      sentAt: new Date()
    });
  }

  console.log('\nSeed completed successfully. Demo login credentials:');
  console.log('------------------------------------------------------------');
  for (const u of DEMO_USERS) {
    console.log(`${u.role.padEnd(16)} | ${u.email.padEnd(22)} | ${DEMO_PASSWORD}`);
  }
  console.log('------------------------------------------------------------\n');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
