import express from 'express';
import { generateSiteReport } from '../controllers/reportController.js';

const reportRouter = express.Router();

// GET /api/report?siteId=SITE001
reportRouter.get('/', generateSiteReport);

export default reportRouter;
