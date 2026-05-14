const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true, unique: true },
    permission_ids: { type: [Number], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Role', roleSchema);
