// src/config/db.js
const mongoose = require('mongoose');

module.exports = async () => {
  try {
    const options = {
      maxPoolSize: 1,
      serverSelectionTimeoutMS: 3000,
      socketTimeoutMS: 30000,
      maxIdleTimeMS: 30000,
      heartbeatFrequencyMS: 10000,
    };
    await mongoose.connect(process.env.MONGO_URI, options);
    console.log(' MongoDB connected (Single connection pool)');
    mongoose.connection.on('error', err => console.error('MongoDB connection error:', err));
    mongoose.connection.on('disconnected', () => console.log('MongoDB disconnected'));
  } catch (error) {
    console.error(' MongoDB error:', error.message);
    process.exit(1);
  }
};
