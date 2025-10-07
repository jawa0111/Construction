import express from 'express';
import { assignSupervisor, getAllAssignments, updateAssignment, deleteAssignment, getSupervisorAssignedSites, getSiteAssignedSupervisor } from '../controllers/supassignController.js';

const supassignRouter = express.Router();

// POST /assign - Assign supervisor to a site (Admin only)
// Request body: { supervisorId: String, siteId: String, allocatedPeriod: { from: Date, to: Date } }
supassignRouter.post('/assign', assignSupervisor);

// GET / - Get all supervisor assignments (Admin only)
supassignRouter.get('/', getAllAssignments);

// GET /my-sites - Get assigned sites for logged-in supervisor
supassignRouter.get('/my-sites', getSupervisorAssignedSites);

// GET /supervisor/:supervisorId - Get assigned sites for a specific supervisor (Admin can query any supervisor)
supassignRouter.get('/supervisor/:supervisorId', getSupervisorAssignedSites);

// GET /site/:siteId - Get supervisor assigned to a specific site
supassignRouter.get('/site/:siteId', getSiteAssignedSupervisor);

// PUT /:id - Update supervisor assignment (Admin only)
supassignRouter.put('/:id', updateAssignment);

// DELETE /:id - Delete supervisor assignment (Admin only)
supassignRouter.delete('/:id', deleteAssignment);

export default supassignRouter;
