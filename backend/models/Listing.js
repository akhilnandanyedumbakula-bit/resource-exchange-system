const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['tools', 'furniture', 'electronics', 'books', 'other', 'services']
  },
  image_url: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['available', 'borrowed', 'unavailable'],
    default: 'available'
  },
  // GeoJSON format for the Provider's (Item's) distinct location
  location: {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  pickupAddress: { 
    type: String, 
    required: true,
    default: "Not specified"
  }
}, {
  timestamps: true
});

// Create 2dsphere index for geospatial queries
listingSchema.index({ location: '2dsphere' });

const Listing = mongoose.model('Listing', listingSchema);
module.exports = Listing;
