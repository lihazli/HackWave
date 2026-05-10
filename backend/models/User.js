const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username:         { type: String, required: true, unique: true, trim: true },
  email:            { type: String, required: true, unique: true, lowercase: true },
  password:         { type: String, required: true },
  department:       { type: String, default: 'General' },
  shieldPoints:     { type: Number, default: 0 },
  reportsSubmitted: { type: Number, default: 0 },
  correctReports:   { type: Number, default: 0 },
  badges:           [{ type: String }],
  rank:             { type: String, default: 'Rookie Guard' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);