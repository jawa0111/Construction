
import express from 'express';
import { registerMaterial } from '../controllers/materialController.js';

const materialRouter = express.Router();

// Test endpoint
materialRouter.get('/test-route', (req, res) => {
    console.log('Material route test endpoint hit!');
    res.json({ success: true, message: 'Material route is working!' });
});

// POST /assign - Assign materials to a site by siteId
// Request body: { siteId: String, requiredMaterials: Array, additionalMaterials: Array }
materialRouter.post('/assign', (req, res, next) => {
    console.log('Received request to /api/material/assign', req.body);
    registerMaterial(req, res, next);
});

export default materialRouter;

