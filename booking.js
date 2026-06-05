const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
    },

    nationality: {
      type: String,
      required: [true, 'Nationality is required'],
      enum: {
      values: ['Nepali', 'Others'],
      message: 'Invalid nationality'
     }
    },

    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^[0-9+\-\s]{7,20}$/, 'Please enter a valid phone number']
    },

    people: {
      type: Number,
      required: [true, 'Number of travelers is required'],
      min: [1, 'Minimum 1 person required'],
      max: [50, 'Maximum 50 people allowed']
    },

    tour: {
      type: String,
      required: [true, 'Trip type is required'],
      enum: {
        values: ['Trekking', 'Sightseeing', 'Lake Activities', 'Jungle Safari', 'Custom Tour'],
        message: 'Invalid trip type selected'
      }
    },

    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
      maxlength: [200, 'Destination cannot exceed 200 characters']
    },

    start_date: {
      type: String,
      required: [true, 'Start date is required']
    },

    end_date: {
      type: String,
      required: [true, 'End date is required']
    },

    pickup: {
      type: String,
      trim: true,
      maxlength: [200, 'Pickup location cannot exceed 200 characters']
    },

    message: {
      type: String,
      trim: true,
      maxlength: [1000, 'Message cannot exceed 1000 characters']
    },

    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled'],
      default: 'Pending'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Booking', bookingSchema);