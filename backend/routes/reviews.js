const express = require('express');
const { body, validationResult } = require('express-validator');
const Review = require('../models/Review');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Create review
router.post('/', authMiddleware, [
  body('reviewee_id').notEmpty(),
  body('rating').isInt({ min: 1, max: 5 }),
  body('comment').optional().trim()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { reviewee_id, rating, comment, listing_id } = req.body;
    const reviewerId = req.user.id;

    if (reviewerId === reviewee_id) {
      return res.status(400).json({ error: 'Cannot review yourself' });
    }

    // Check if reviewee exists
    const reviewee = await User.findById(reviewee_id);
    if (!reviewee) {
      return res.status(404).json({ error: 'User not found' });
    }

    const review = await Review.create({
      reviewer_id: reviewerId,
      reviewee_id,
      rating,
      comment,
      listing_id
    });

    // Update user rating
    const reviews = await Review.find({ reviewee_id });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await User.findByIdAndUpdate(reviewee_id, {
      rating: avgRating.toFixed(2),
      total_ratings: reviews.length
    });

    res.status(201).json(review);
  } catch (err) {
    console.error('Create review error:', err);
    res.status(500).json({ error: 'Failed to create review' });
  }
});

// Get reviews for user
router.get('/user/:user_id', async (req, res) => {
  try {
    const reviews = await Review.find({ reviewee_id: req.params.user_id })
      .populate('reviewer_id', 'username avatar_url')
      .sort({ createdAt: -1 });

    const transformed = reviews.map(r => ({
      ...r.toObject(),
      username: r.reviewer_id?.username,
      avatar_url: r.reviewer_id?.avatar_url
    }));

    res.json(transformed);
  } catch (err) {
    console.error('Get reviews error:', err);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

// Get reviews by user
router.get('/by/:user_id', async (req, res) => {
  try {
    const reviews = await Review.find({ reviewer_id: req.params.user_id })
      .populate('reviewee_id', 'username')
      .sort({ createdAt: -1 });

    const transformed = reviews.map(r => ({
      ...r.toObject(),
      reviewee_name: r.reviewee_id?.username
    }));

    res.json(transformed);
  } catch (err) {
    console.error('Get user reviews error:', err);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

module.exports = router;
