const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
const Booking = require('./booking');

// Middleware
app.use(cors());
app.use(helmet());
app.use(express.json({ limit: '10kb' })); // ✅ max 10kb per request

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 30000,
  family: 4
})
.then(() => console.log('✅ MongoDB Connected!'))
.catch((err) => console.log('❌ Connection failed:', err));

// Test route
app.get('/', (req, res) => {
  res.send('Tours & Travel Backend is Running!');
});

// Booking API route
app.post('/api/booking', async (req, res) => {
  try {
    const { name, email, nationality, phone, people, tour, destination, start_date, end_date, pickup, message } = req.body;
    const booking = new Booking({ name, email, nationality, phone, people, tour, destination, start_date, end_date, pickup, message });
    await booking.save();
    res.json({ success: true, message: 'Booking submitted successfully!' });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// Get all bookings
app.get('/api/admin/bookings', async (req, res) => {
  const adminKey = req.headers['x-admin-key'];
  if (adminKey !== process.env.ADMIN_KEY) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update booking status
app.patch('/api/admin/bookings/:id', async (req, res) => {
  const adminKey = req.headers['x-admin-key'];
  if (adminKey !== process.env.ADMIN_KEY) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete booking
app.delete('/api/admin/bookings/:id', async (req, res) => {
  const adminKey = req.headers['x-admin-key'];
  if (adminKey !== process.env.ADMIN_KEY) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Booking deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin login route
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (username === process.env.ADMIN_USER && password === process.env.ADMIN_PASS) {
    res.json({ success: true, token: process.env.ADMIN_KEY });
  } else {
    res.status(401).json({ success: false, message: 'Invalid username or password' });
  }
});
// ===== TEMPORARY DEBUG — DELETE THIS AFTER FIXING =====
app.get('/api/debug-auth', (req, res) => {
  const hash = process.env.ADMIN_PASS_HASH || '';
  res.json({
    adminUser: process.env.ADMIN_USER || '(missing)',
    hashLength: hash.length,
    hashStartsWith: hash.substring(0, 7),
    passwordMatches: require('bcryptjs').compareSync('Dream11sucess', hash),
    jwtSecretLength: (process.env.JWT_SECRET || '').length
  });
});
// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});