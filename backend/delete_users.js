
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neighborhood_exchange')
  .then(async () => {
    try {
      await User.deleteMany({ email: { $in: ['yedumbakukaakhilnandan2005@gmail.com', 'yedumbakulaakhilnandan2005@gmail.com', 'chinna@gmail.com', 'chinna@example.com'] } });
      console.log('Deleted old seeded test users');
      process.exit(0);
    } catch(e) { console.error(e); process.exit(1); }
  });

