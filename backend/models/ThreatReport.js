const mongoose = require('mongoose');

const threatReportSchema = new mongoose.Schema({
  userId:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username:      { type: String, required: true },
  department:    { type: String, default: 'General' },
  reportContent: { type: String, required: true },

  threatCategory: {
    type: String,
    enum: ['phishing', 'malware', 'social_engineering', 'ransomware', 'spam', 'safe', 'unknown'],
    default: 'unknown'
  },
  severity: {
    type: String,
    enum: ['critical', 'high', 'medium', 'low', 'safe'],
    default: 'low'
  },
  aiAnalysis:   { type: String, default: '' },
  userFeedback: { type: String, default: '' },
  pointsAwarded:{ type: Number, default: 0 },
  isLegitimate: { type: Boolean, default: false },

  status: {
    type: String,
    enum: ['pending', 'analyzed', 'reviewed'],
    default: 'pending'
  }
}, { timestamps: true });

module.exports = mongoose.model('ThreatReport', threatReportSchema);
