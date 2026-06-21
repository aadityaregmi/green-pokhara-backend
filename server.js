const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const Booking = require('./booking');

const allowedOrigins = [
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(helmet());
app.use(express.json({ limit: '10kb' }));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many login attempts. Try again later.' }
});

const bookingLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 20 });

function verifyAdmin(req, res, next) {
  const token = req.headers['x-admin-key'];
  if (!token) return res.status(401).json({ success: false, message: 'Unauthorized' });
  try {
    jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
  }
}

mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 30000, family: 4 })
  .then(() => console.log('✅ MongoDB Connected!'))
  .catch((err) => console.log('❌ Connection failed:', err));

app.get('/', (req, res) => {
  res.send('Tours & Travel Backend is Running!');
});

app.post('/api/booking', bookingLimiter, async (req, res) => {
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

app.post('/api/admin/login', loginLimiter, async (req, res) => {
  const { username, password } = req.body;
  const userOk = username === process.env.ADMIN_USER;
  const passOk = userOk && await bcrypt.compare(password || '', process.env.ADMIN_PASS_HASH || '');
  if (userOk && passOk) {
    const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '2h' });
    res.json({ success: true, token });
  } else {
    res.status(401).json({ success: false, message: 'Invalid username or password' });
  }
});

app.get('/api/admin/bookings', verifyAdmin, async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.patch('/api/admin/bookings/:id', verifyAdmin, async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.delete('/api/admin/bookings/:id', verifyAdmin, async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Booking deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});