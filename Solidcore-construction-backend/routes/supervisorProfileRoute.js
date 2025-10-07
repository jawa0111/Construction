import express from 'express';
import { body } from 'express-validator';
import { 
  createSupervisorProfile, 
  getSupervisorProfiles,
  deleteSupervisorProfile,
  updateSupervisorProfile
} from '../controllers/supervisorProfileController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Validation rules
const profileValidation = [
  body('supervisorId')
    .trim()
    .notEmpty()
    .withMessage('Supervisor ID is required'),
  body('siteId')
    .trim()
    .notEmpty()
    .withMessage('Site ID is required'),
  body('allocatedPeriod')
    .trim()
    .notEmpty()
    .withMessage('Allocated period is required')
];

// Public routes (no authentication required)
// Remove authentication middleware to make these endpoints public

// Routes
router
  .route('/')
  .post(profileValidation, createSupervisorProfile)
  .get(getSupervisorProfiles);

router
  .route('/:id')
  .put(profileValidation, updateSupervisorProfile)
  .delete(deleteSupervisorProfile);

export default router;
