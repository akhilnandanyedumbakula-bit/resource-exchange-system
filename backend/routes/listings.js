const express = require('express');
const { body, validationResult } = require('express-validator');
const Listing = require('../models/Listing');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Create listing
router.post('/', authMiddleware, [
  body('title').notEmpty().trim(),
  body('description').notEmpty().trim(),
  body('category').notEmpty().trim()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { title, description, category, image_url, lat, lng, pickupAddress } = req.body;
    const userId = req.user.id;

    // Build the location object if coordinates are provided
    let locationData = { type: 'Point', coordinates: [0, 0] }; // Default dummy
    if (lat && lng) {
      locationData = { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] };
    }

    const listing = await Listing.create({
      user_id: userId,
      title,
      description,
      category,
      image_url,
      location: locationData,
      pickupAddress: pickupAddress || 'Not specified'
    });

    res.status(201).json(listing);
  } catch (err) {
    console.error('Create listing error:', err);
    res.status(500).json({ error: 'Failed to create listing' });
  }
});

// Get all listings
router.get('/', async (req, res) => {
  try {
    const { category, search, status } = req.query;
    let filter = {};

    if (category) filter.category = category;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const listings = await Listing.find(filter)
      .populate('user_id', 'username avatar_url rating')
      .sort({ createdAt: -1 })
      .limit(50);
    
    // Transform to match previous structure if needed
    const transformed = listings.map(l => ({
      ...l.toObject(),
      username: l.user_id?.username,
      avatar_url: l.user_id?.avatar_url,
      rating: l.user_id?.rating,
      user_id: l.user_id?._id
    }));

    res.json(transformed);
  } catch (err) {
    console.error('Get listings error:', err);
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// Search Nearby Listings
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, maxDistance = 10000, search } = req.query; // Default 10km

    if (!lat || !lng) {
      return res.status(400).json({ error: "Location (lat, lng) is required" });
    }

    const query = {
      status: 'available',
      location: {
        $near: {
          $geometry: { 
            type: "Point", 
            coordinates: [parseFloat(lng), parseFloat(lat)] 
          },
          $maxDistance: parseInt(maxDistance)
        }
      }
    };

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const listings = await Listing.find(query)
      .populate('user_id', 'username avatar_url rating')
      .limit(50);

    res.json(listings);
  } catch (err) {
    console.error('Nearby search error:', err);
    res.status(500).json({ error: 'Failed to search nearby listings' });
  }
});

// Get single listing
router.get('/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate('user_id', 'username avatar_url rating bio');

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const transformed = {
      ...listing.toObject(),
      username: listing.user_id?.username,
      avatar_url: listing.user_id?.avatar_url,
      rating: listing.user_id?.rating,
      bio: listing.user_id?.bio,
      user_id: listing.user_id?._id
    };

    res.json(transformed);
  } catch (err) {
    console.error('Get listing error:', err);
    res.status(500).json({ error: 'Failed to fetch listing' });
  }
});

// Update listing
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    let listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listing.user_id.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { title, description, category, status, image_url } = req.body;
    
    listing.title = title || listing.title;
    listing.description = description || listing.description;
    listing.category = category || listing.category;
    listing.status = status || listing.status;
    listing.image_url = image_url || listing.image_url;

    await listing.save();
    res.json(listing);
  } catch (err) {
    console.error('Update listing error:', err);
    res.status(500).json({ error: 'Failed to update listing' });
  }
});

// Delete listing
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listing.user_id.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await Listing.findByIdAndDelete(req.params.id);
    res.json({ message: 'Listing deleted successfully' });
  } catch (err) {
    console.error('Delete listing error:', err);
    res.status(500).json({ error: 'Failed to delete listing' });
  }
});

module.exports = router;
