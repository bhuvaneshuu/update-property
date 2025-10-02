const mongoose = require('mongoose');

const masterSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: [
        'projects',
        'zones',
        'propertyTypes',
        'furnishingTypes',
        'orientations',
        'views',
        'amenities',
        'petPolicies',
      ],
      trim: true,
    },
    value: { type: String, required: true, trim: true },
    active: { type: Boolean, default: true },
    project: { type: String, trim: true },
  },
  { timestamps: true }
);

masterSchema.index({ type: 1, value: 1, project: 1 }, { unique: true });

module.exports = mongoose.model('Master', masterSchema);
