const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema({
  // FEATURE: Auto-generated unique tracking ID — NEO-2024-001
  trackingId:   { type: String, unique: true },

  // Who raised it (null if anonymous)
  submittedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  isAnonymous:  { type: Boolean, default: false },

  // Case details from the form
  title:        { type: String, required: true },
  description:  { type: String, required: true },
  category:     { type: String, enum: ['Safety', 'Policy', 'Facilities', 'HR', 'Other'], required: true },
  department:   { type: String, required: true },
  location:     { type: String, required: true },
  severity:     { type: String, enum: ['Low', 'Medium', 'High'], required: true },
  attachment:   { type: String, default: null },

  // FEATURE: Case Lifecycle — moves through these stages
  status: {
    type: String,
    enum: ['New', 'Assigned', 'In Progress', 'Pending', 'Resolved', 'Escalated'],
    default: 'New'  // every new submission starts here
  },

  assignedTo:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  notes:          [{ text: String, addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, addedAt: { type: Date, default: Date.now } }],

  // FEATURE: Public Hub data — filled when case is Resolved
  actionTaken:    { type: String, default: '' },
  whatChanged:    { type: String, default: '' },

  assignedAt:     { type: Date, default: null },
  lastResponseAt: { type: Date, default: null },
  resolvedAt:     { type: Date, default: null },
  createdAt:      { type: Date, default: Date.now }
});

// FEATURE: Auto Tracking ID — pre-save hook runs before every DB insert
// Counts existing documents, formats as NEO-YYYY-001
caseSchema.pre('save', async function (next) {
  if (this.trackingId) return next(); // skip if already has one
  const year  = new Date().getFullYear();
  const count = await mongoose.model('Case').countDocuments();
  this.trackingId = `NEO-${year}-${String(count + 1).padStart(3, '0')}`;
  next();
});

module.exports = mongoose.model('Case', caseSchema);
