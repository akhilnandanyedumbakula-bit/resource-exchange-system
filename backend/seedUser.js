const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neighborhood_exchange')
  .then(async () => {
    try {
      const emails = [
        'yedumbakukaakhilnandan2005@gmail.com', // The one with typo 'k'
        'yedumbakulaakhilnandan2005@gmail.com'  // The correct one with 'l'
      ];

      for (const email of emails) {
        let user = await User.findOne({ email });
        if (!user) {
          await User.create({
            email: email,
            password: 'password', // 8 characters, matches your screenshot length
            username: email.split('@')[0],
            full_name: 'Akhil Nandan'
          });
          console.log(`Created user: ${email} with password: password`);
        } else {
          user.password = 'password';
          await user.save();
          console.log(`Updated user password: ${email} to password`);
        }
      }

      process.exit(0);
    } catch (e) {
      console.error(e);
      process.exit(1);
    }
  });
