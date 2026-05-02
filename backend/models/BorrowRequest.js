const mongoose = require('mongoose');

const BorrowRequestSchema = new mongoose.Schema({
  itemId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Listing', 
    required: true 
  },
  requesterId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  providerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['pending', 'ready_for_pickup', 'completed', 'rejected'], 
    default: 'pending' 
  },
  duration: {
    type: String, // e.g., "3 days", "2 hours"
    required: true
  },
  
  // Mutual Location Storage
  requesterLocation: { // The User's Location
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true },
    addressStr: { type: String } // E.g., "User's House"
  },
  providerLocation: { // The Provider's Location
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true },
    addressStr: { type: String } // E.g., "Provider's Office"
  },
  distanceKm: { type: Number, required: true },
  
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('BorrowRequest', BorrowRequestSchema);
