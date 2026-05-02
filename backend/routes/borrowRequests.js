const express = require('express');
const BorrowRequest = require('../models/BorrowRequest');
const Listing = require('../models/Listing');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Helper for distance (Haversine)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return parseFloat((R * c).toFixed(2));
}

// 1. Create Borrow Request (User perspective)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { itemId, requesterLat, requesterLng, requesterAddress, duration } = req.body;
    const requesterId = req.user.id;

    if (!duration) return res.status(400).json({ error: "Borrow duration is required" });

    const listing = await Listing.findById(itemId);
    if (!listing) return res.status(404).json({ error: "Listing not found" });
    if (listing.status !== 'available') return res.status(400).json({ error: "Item not available" });

    const distance = calculateDistance(
      parseFloat(requesterLat), parseFloat(requesterLng),
      listing.location.coordinates[1], listing.location.coordinates[0]
    );

    const borrowRequest = new BorrowRequest({
      itemId,
      requesterId,
      providerId: listing.user_id,
      requesterLocation: {
        type: 'Point',
        coordinates: [parseFloat(requesterLng), parseFloat(requesterLat)],
        addressStr: requesterAddress || 'User Location'
      },
      providerLocation: {
        type: 'Point',
        coordinates: listing.location.coordinates,
        addressStr: listing.pickupAddress
      },
      duration,
      distanceKm: distance
    });

    await borrowRequest.save();
    res.status(201).json(borrowRequest);
  } catch (err) {
    console.error('Create request error:', err);
    res.status(500).json({ error: 'Failed to create borrow request' });
  }
});

// 2. Get incoming requests (Provider perspective)
router.get('/incoming', authMiddleware, async (req, res) => {
  try {
    const requests = await BorrowRequest.find({ providerId: req.user.id, status: 'pending' })
      .populate('itemId', 'title')
      .populate('requesterId', 'username avatar_url');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch incoming requests' });
  }
});

// 3. Get my sent requests (User perspective)
router.get('/sent', authMiddleware, async (req, res) => {
  try {
    const requests = await BorrowRequest.find({ requesterId: req.user.id })
      .populate('itemId', 'title')
      .populate('providerId', 'username avatar_url');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch sent requests' });
  }
});

// 4. Accept Request (Provider action)
router.post('/:id/accept', authMiddleware, async (req, res) => {
  try {
    const request = await BorrowRequest.findById(req.id);
    if (!request) return res.status(404).json({ error: 'Request not found' });
    if (request.providerId.toString() !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });

    request.status = 'ready_for_pickup';
    await request.save();

    // Update listing status
    await Listing.findByIdAndUpdate(request.itemId, { status: 'borrowed' });

    res.json({ message: 'Request accepted. Item ready for pickup.', request });
  } catch (err) {
    res.status(500).json({ error: 'Failed to accept request' });
  }
});

module.exports = router;
