import express from 'express';
import { assignWorkforce } from '../controllers/workforceController.js';

const workforceRouter = express.Router();

// POST /assign - Assign workforce to a site by siteId
// Request body: { siteId: String, workforce: Array, estimatedCost: Number }
workforceRouter.post("/assign", assignWorkforce);

export default workforceRouter;