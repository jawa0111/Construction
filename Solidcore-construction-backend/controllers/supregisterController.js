import Supervisor from '../models/supregister.js';
import { validationResult } from 'express-validator';

/**
 * @desc    Register a new supervisor
 * @route   POST /api/supRegister
 * @access  Public
 */
export const registerSupervisor = async (req, res) => {
    // Validate request body
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { supervisorId, supervisorName, username, password, recoveryEmail, nic } = req.body;

    try {
        // Check if supervisor ID already exists
        const existingSupervisorId = await Supervisor.findOne({ supervisorId });
        if (existingSupervisorId) {
            return res.status(400).json({ error: 'Supervisor ID already exists' });
        }

        // Check if username already exists
        const existingUsername = await Supervisor.findOne({ username });
        if (existingUsername) {
            return res.status(400).json({ error: 'Username is already taken' });
        }

        const existingEmail = await Supervisor.findOne({ recoveryEmail });
        if (existingEmail) {
            return res.status(400).json({ error: 'Email is already registered' });
        }

        // Create new supervisor
        const supervisor = new Supervisor({
            supervisorId,
            supervisorName,
            username,
            password,
            recoveryEmail,
            nic // Include NIC in the new supervisor document
        });

        // Save supervisor to database
        await supervisor.save();
        supervisor.password = undefined;

        res.status(201).json({
            success: true,
            message: 'Supervisor registered successfully',
            data: supervisor
        });

    } catch (error) {
        console.error('Error registering supervisor:', error);
        res.status(500).json({
            error: 'Server error',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * @desc    Get all supervisors
 * @route   GET /api/supervisors
 * @access  Private/Admin
 */
export const getAllSupervisors = async (req, res) => {
    try {
        const supervisors = await Supervisor.find()
            .select('-password')
            .sort({ createdAt: -1 }); // Sort by creation date in descending order (newest first)
            
        res.status(200).json({
            success: true,
            count: supervisors.length,
            data: supervisors
        });
    } catch (error) {
        console.error('Error fetching supervisors:', error);
        res.status(500).json({
            error: 'Server error',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * @desc    Get single supervisor by ID
 * @route   GET /api/supervisors/:id
 * @access  Private/Admin
 */
// @desc    Delete a supervisor
// @route   DELETE /api/supRegister/supervisors/:id
// @access  Public
export const deleteSupervisor = async (req, res) => {
    try {
        const supervisor = await Supervisor.findByIdAndDelete(req.params.id);
        
        if (!supervisor) {
            return res.status(404).json({ error: 'Supervisor not found' });
        }
        
        res.status(200).json({ message: 'Supervisor deleted successfully' });
    } catch (error) {
        console.error('Error deleting supervisor:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// @desc    Get single supervisor by ID
// @route   GET /api/supervisors/:id
// @access  Private/Admin
export const getSupervisorById = async (req, res) => {
    try {
        const supervisor = await Supervisor.findById(req.params.id).select('-password');
        
        if (!supervisor) {
            return res.status(404).json({
                error: 'Supervisor not found'
            });
        }

        res.status(200).json({
            success: true,
            data: supervisor
        });
    } catch (error) {
        console.error('Error fetching supervisor:', error);
        res.status(500).json({
            error: 'Server error',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * @desc    Update a supervisor
 * @route   PUT /api/supRegister/supervisors/:id
 * @access  Private/Admin
 */
export const updateSupervisor = async (req, res) => {
    try {
        const { username, recoveryEmail, supervisorName, isActive } = req.body;
        
        // Find supervisor by ID
        let supervisor = await Supervisor.findById(req.params.id);
        
        if (!supervisor) {
            return res.status(404).json({ error: 'Supervisor not found' });
        }

        // Check if username is being changed and if it's already taken
        if (username && username !== supervisor.username) {
            const existingUsername = await Supervisor.findOne({ username });
            if (existingUsername) {
                return res.status(400).json({ error: 'Username is already taken' });
            }
        }

        // Check if email is being changed and if it's already taken
        if (recoveryEmail && recoveryEmail !== supervisor.recoveryEmail) {
            const existingEmail = await Supervisor.findOne({ recoveryEmail });
            if (existingEmail) {
                return res.status(400).json({ error: 'Email is already registered' });
            }
        }

        // Update supervisor fields
        const updateFields = {};
        if (username) updateFields.username = username;
        if (recoveryEmail) updateFields.recoveryEmail = recoveryEmail;
        if (supervisorName) updateFields.supervisorName = supervisorName;
        if (isActive !== undefined) updateFields.isActive = isActive;

        // Update the supervisor
        supervisor = await Supervisor.findByIdAndUpdate(
            req.params.id,
            { $set: updateFields },
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({
            success: true,
            message: 'Supervisor updated successfully',
            data: supervisor
        });

    } catch (error) {
        console.error('Error updating supervisor:', error);
        res.status(500).json({
            error: 'Server error',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};