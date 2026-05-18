const mongoose = require('mongoose');

const processReportSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    document_type: { type: String, required: true, trim: true },
    main_document_name: { type: String, required: true, trim: true },
    support_document_name: { type: String, default: '', trim: true },
    report_markdown: { type: String, required: true },
    report_structured: { type: mongoose.Schema.Types.Mixed, default: null },
    workflow: { type: String, default: 'qaqc', trim: true, index: true },
    report_title: { type: String, default: '', trim: true },
    checked_by_user_id: { type: String, default: '', index: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('ProcessReport', processReportSchema);
