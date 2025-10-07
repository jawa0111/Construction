import express from 'express';
import { registerSite, getAllSites, updateSite, deleteSite } from '../controllers/siteController.js';


const siteRouter=express.Router();
siteRouter.post("/",registerSite);
siteRouter.get("/",getAllSites);
siteRouter.put("/:id",updateSite);
siteRouter.delete("/:id",deleteSite);

export default siteRouter;