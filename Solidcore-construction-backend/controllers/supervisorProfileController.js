import SupervisorProfile from '../models/supervisorProfile.js';
import { validationResult } from 'express-validator';

/**
 * @desc    Create a new supervisor profile
 * @route   POST /api/supervisor-profiles
 * @access  Private/Admin
 */
export const createSupervisorProfile = async (req, res) => {
  console.log('Received request to create supervisor profile:', {
    body: req.body,
    headers: req.headers,
    method: req.method,
    url: req.originalUrl
  });

  // Validate request body
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Validation errors:', errors.array());
    return res.status(400).json({ 
      success: false,
      errors: errors.array() 
    });
  }

  const { supervisorId, siteId, allocatedPeriod } = req.body;

  try {
    // Check if assignment already exists
    const existingAssignment = await SupervisorProfile.findOne({ 
      supervisorId,
      siteId 
    });

    if (existingAssignment) {
      return res.status(400).json({ 
        success: false,
        message: 'This supervisor is already assigned to the selected site' 
      });
    }

    // Create new profile
    const profile = new SupervisorProfile({
      supervisorId,
      siteId,
      allocatedPeriod
    });

    // Save to database
    const savedProfile = await profile.save();

    res.status(201).json({
      success: true,
      message: 'Supervisor profile created successfully',
      data: savedProfile
    });

  } catch (error) {
    console.error('Error creating supervisor profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * @desc    Get all supervisor profiles
 * @route   GET /api/supervisor-profiles
 * @access  Private/Admin
 */
export const getSupervisorProfiles = async (req, res) => {
  try {
    const profiles = await SupervisorProfile.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: profiles.length,
      data: profiles
    });
    
  } catch (error) {
    console.error('Error fetching supervisor profiles:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * @desc    Update a supervisor profile
 * @route   PUT /api/supervisor-profiles/:id
 * @access  Private/Admin
 */
export const updateSupervisorProfile = async (req, res) => {
  // Validate request body
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false,
      errors: errors.array() 
    });
  }

  const { supervisorId, siteId, allocatedPeriod, supervisorName, supervisorNIC, supervisorContact, supervisorEmail } = req.body;
  const profileId = req.params.id;

  try {
    // Check if profile exists
    let profile = await SupervisorProfile.findById(profileId);
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Supervisor profile not found'
      });
    }

    // Check if another profile already has the same supervisorId and siteId
    const existingAssignment = await SupervisorProfile.findOne({
      _id: { $ne: profileId },
      supervisorId,
      siteId
    });

    if (existingAssignment) {
      return res.status(400).json({
        success: false,
        message: 'This supervisor is already assigned to the selected site'
      });
    }

    // Update the profile
    const updatedData = {
      supervisorId,
      siteId,
      allocatedPeriod,
      ...(supervisorName && { supervisorName }),
      ...(supervisorNIC && { supervisorNIC }),
      ...(supervisorContact && { supervisorContact }),
      ...(supervisorEmail && { supervisorEmail })
    };

    profile = await SupervisorProfile.findByIdAndUpdate(
      profileId,
      { $set: updatedData },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Supervisor profile updated successfully',
      data: profile
    });

  } catch (error) {
    console.error('Error updating supervisor profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * @desc    Delete a supervisor profile
 * @route   DELETE /api/supervisor-profiles/:id
 * @access  Private/Admin
 */
export const deleteSupervisorProfile = async (req, res) => {
  try {
    const profile = await SupervisorProfile.findByIdAndDelete(req.params.id);
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Profile deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting supervisor profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
