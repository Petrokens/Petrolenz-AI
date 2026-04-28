const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env'), quiet: true });

const mongoUri = String(process.env.MONGODB_URI || process.env.DB_URL || '').trim();

if (!mongoUri) {
  throw new Error('MONGODB_URI (or DB_URL) is missing in server/.env');
}

async function connectDB() {
  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error', error);
    throw error;
  }
}

module.exports = connectDB;
