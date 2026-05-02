const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const Message = require('../models/Message');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Send message
router.post('/', authMiddleware, [
  body('receiver_id').notEmpty(),
  body('content').notEmpty().trim()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { receiver_id, content, listing_id } = req.body;
    const senderId = req.user.id;

    // Check if receiver exists
    const receiver = await User.findById(receiver_id);
    if (!receiver) {
      return res.status(404).json({ error: 'Receiver not found' });
    }

    const message = await Message.create({
      sender_id: senderId,
      receiver_id,
      content,
      listing_id
    });

    res.status(201).json(message);
  } catch (err) {
    console.error('Send message error:', err);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Get messages with user
router.get('/conversation/:user_id', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const otherUserId = req.params.user_id;

    const messages = await Message.find({
      $or: [
        { sender_id: userId, receiver_id: otherUserId },
        { sender_id: otherUserId, receiver_id: userId }
      ]
    })
    .populate('sender_id', 'username')
    .populate('receiver_id', 'username')
    .sort({ createdAt: 1 })
    .limit(50);

    // Mark as read
    await Message.updateMany(
      { receiver_id: userId, sender_id: otherUserId, read: false },
      { $set: { read: true } }
    );

    const transformed = messages.map(m => ({
      ...m.toObject(),
      sender_name: m.sender_id?.username,
      receiver_name: m.receiver_id?.username
    }));

    res.json(transformed);
  } catch (err) {
    console.error('Get messages error:', err);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Get inbox (unique conversations)
router.get('/inbox', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    // Aggregate to find unique conversations
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [
            { sender_id: new mongoose.Types.ObjectId(userId) },
            { receiver_id: new mongoose.Types.ObjectId(userId) }
          ]
        }
      },
      {
        $project: {
          other_user_id: {
            $cond: [
              { $eq: ["$sender_id", new mongoose.Types.ObjectId(userId)] },
              "$receiver_id",
              "$sender_id"
            ]
          },
          createdAt: 1
        }
      },
      {
        $group: {
          _id: "$other_user_id",
          last_message_time: { $max: "$createdAt" }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user_info"
        }
      },
      {
        $unwind: "$user_info"
      },
      {
        $project: {
          other_user_id: "$_id",
          contact_name: "$user_info.username",
          contact_avatar: "$user_info.avatar_url",
          last_message_time: 1
        }
      },
      {
        $sort: { last_message_time: -1 }
      }
    ]);

    res.json(conversations);
  } catch (err) {
    console.error('Get inbox error:', err);
    res.status(500).json({ error: 'Failed to fetch inbox' });
  }
});

module.exports = router;
