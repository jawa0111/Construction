import express from 'express';
import { body } from 'express-validator';
import { registerSupervisor, getAllSupervisors, getSupervisorById, deleteSupervisor, updateSupervisor } from '../controllers/supregisterController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Validation rules
const supervisorValidation = [
    body('supervisorId')
        .trim()
        .matches(/^SP-\d{3}$/)
        .withMessage('Supervisor ID must be in format SP-XXX (e.g., SP-001)'),
    body('username')
        .trim()
        .isLength({ min: 5, max: 20 })
        .withMessage('Username must be between 5 and 20 characters long')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username can only contain letters, numbers, and underscores'),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long')
        .matches(/[A-Z]/)
        .matches(/[a-z]/)
        .withMessage('Password must contain at least one lowercase letter')
        .matches(/[0-9]/)
        .withMessage('Password must contain at least one number')
        .matches(/[!@#$%^&*(),.?":{}|<>]/)
        .withMessage('Password must contain at least one special character'),
    body('recoveryEmail')
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail()
    ];

// Public routes
router.post('/register', supervisorValidation, registerSupervisor);
router.get('/supervisors', getAllSupervisors);
router.delete('/supervisors/:id', deleteSupervisor);
router.put('/supervisors/:id', updateSupervisor);

// Protected routes (none for now)
// router.use(protect);
// router.use(admin);
// router.get('/supervisors/:id', getSupervisorById);
export default router;