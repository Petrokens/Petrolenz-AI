const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true, index: true },
    key: { type: String, required: true, trim: true, unique: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Permission', permissionSchema);
