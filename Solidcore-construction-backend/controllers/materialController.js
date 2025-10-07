import MaterialManagement from '../models/material.js';
import siteRegister from '../models/site.js';
import { checkSupervisorSiteAccess } from '../utils/supervisorAuth.js';

export async function registerMaterial(req, res) {
    try {
        const { siteId, requiredMaterials = [], additionalMaterials = [] } = req.body;
        
        if (!siteId) {
            return res.status(400).json({ error: "Site ID is required" });
        }
        
        // Find site by SITE ID
        const site = await siteRegister.findOne({ "SITE ID": siteId });
        if (!site) {
            return res.status(404).json({ error: "Site not found. Please provide a valid site ID." });
        }


        // Fixed unit prices for each material
        const unitPriceMap = {
            "Cement": 2200,
            "Sand": 20000,
            "Gravel": 10000,
            "Paint": 1800,
            "Aluminium Door Unit": 30000,
            "Glass Panel Unit": 5000,
            "Steel Bars": 2000,
            "Bricks": 500,
            "Timber": 50000,
            "Ready-mix Concrete": 35000,
            "Tiles": 2000,
            "Nails / Screws": 600,
            "Bitumen": 300000,
            "Crushed Stone": 12000
        };

        // Find existing material for this site
        let existing = await MaterialManagement.findOne({ site: site._id });
        let combinedRequired = [];
        let combinedAdditional = [];
        if (existing) {
            combinedRequired = [...existing.requiredMaterials, ...requiredMaterials];
            combinedAdditional = [...existing.additionalMaterials, ...additionalMaterials];
        } else {
            combinedRequired = [...requiredMaterials];
            combinedAdditional = [...additionalMaterials];
        }

        // Calculate estimated average cost using unit prices
        let estimatedAverageCost = 0;
        combinedRequired.forEach(mat => {
            const price = unitPriceMap[mat.name] || 0;
            estimatedAverageCost += mat.quantity * price;
        });
        combinedAdditional.forEach(mat => {
            const price = unitPriceMap[mat.name] || 0;
            estimatedAverageCost += mat.quantity * price;
        });

        let result;
        if (existing) {
            // Update existing document
            existing.requiredMaterials = combinedRequired;
            existing.additionalMaterials = combinedAdditional;
            existing.estimatedAverageCost = estimatedAverageCost;
            await existing.save();
            result = existing;
        } else {
            // Create new document
            const newMaterial = new MaterialManagement({
                site: site._id,
                requiredMaterials: combinedRequired,
                additionalMaterials: combinedAdditional,
                estimatedAverageCost
            });
            await newMaterial.save();
            result = newMaterial;
        }
        res.json({ message: "Material assigned successfully", material: result });
    } catch (error) {
        res.status(500).json({ error: "Material assignment failed", details: error.message });
    }
}
