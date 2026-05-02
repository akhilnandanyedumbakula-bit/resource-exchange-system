const express = require('express');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Review = require('../models/Review');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get user profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get user listings
    const listings = await Listing.find({ user_id: user._id, status: "available" });

    // Get user reviews
    const reviews = await Review.find({ reviewee_id: user._id })
      .populate('reviewer_id', 'username avatar_url')
      .sort({ createdAt: -1 });

    const transformedReviews = reviews.map(r => ({
      ...r.toObject(),
      reviewer_name: r.reviewer_id?.username,
      avatar_url: r.reviewer_id?.avatar_url
    }));

    res.json({ user, listings, reviews: transformedReviews });
  } catch (err) {
    console.error('Get user profile error:', err);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// Update user profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { full_name, bio, avatar_url } = req.body;
    const userId = req.user.id;

    const user = await User.findByIdAndUpdate(
      userId,
      { full_name, bio, avatar_url },
      { new: true, select: '-password' }
    );

    res.json(user);
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Search users
router.get('/search/:query', async (req, res) => {
  try {
    const queryStr = req.params.query;
    const users = await User.find({
      $or: [
        { username: { $regex: queryStr, $options: 'i' } },
        { full_name: { $regex: queryStr, $options: 'i' } }
      ]
    }).select('id username full_name avatar_url rating').limit(20);

    res.json(users);
  } catch (err) {
    console.error('Search users error:', err);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

module.exports = router;
