const mongoose = require('mongoose');

const sidebarItemSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true, index: true },
    section_id: { type: Number, required: true, index: true },
    label: { type: String, required: true, trim: true },
    path: { type: String, required: true, trim: true },
    icon_name: { type: String, default: '', trim: true },
    display_order: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SidebarItem', sidebarItemSchema);
