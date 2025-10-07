import mongoose from 'mongoose';

const supervisorProfileSchema = new mongoose.Schema({
  supervisorId: {
    type: String,
    required: [true, 'Supervisor ID is required'],
    trim: true
  },
  siteId: {
    type: String,
    required: [true, 'Site ID is required'],
    trim: true
  },
  allocatedPeriod: {
    type: String,
    required: [true, 'Allocated period is required'],
    trim: true
  },
  assignedDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Prevent duplicate assignments
supervisorProfileSchema.index({ supervisorId: 1, siteId: 1 }, { unique: true });

const SupervisorProfile = mongoose.model('SupervisorProfile', supervisorProfileSchema);

export default SupervisorProfile;
