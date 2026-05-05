const crypto = require('crypto');
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    user_id: {
      type: String,
      required: true,
      unique: true,
      default: () => crypto.randomUUID(),
      index: true,
    },
    username: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
    password: { type: String, required: true },
    role_id: { type: Number, required: true, index: true },
    refresh_token: { type: String, default: null },
    refresh_token_expires: { type: Date, default: null },
    last_login_at: { type: Date, default: null },
    reset_token: { type: String, default: null, index: true },
    reset_token_expires: { type: Date, default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('User', userSchema);
