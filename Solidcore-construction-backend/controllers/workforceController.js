
import Workforce from "../models/workforce.js";
import siteRegister from "../models/site.js";
import { checkSupervisorSiteAccess } from "../utils/supervisorAuth.js";

export const assignWorkforce = async (req, res) => {
    try {
        
        const { siteId, workforce } = req.body;
        
        // Fixed daily salaries for each role
        const salaryPerDayMap = {
            "Mason (Bricklayer)": 2500,
            "Helper / Labourer": 2600,
            "Carpenter": 2800,
            "Steel Fixer": 2900,
            "Plumber": 3000,
            "Electrician": 3100,
            "Painter": 3000,
            "Tiler": 3200,
            "Welder": 2800,
            "Heavy Machine Operators": 2900
        };

        // Find site by SITE ID
        const site = await siteRegister.findOne({ "SITE ID": siteId });
        if (!site) {
            res.status(404).json({ error: "Site not found. Please provide a valid site ID." });
        } else {
            // Find existing workforce for this site
            let existing = await Workforce.findOne({ site: site._id });
            let combinedWorkforce = [];
            if (existing) {
                combinedWorkforce = [...existing.workforce, ...workforce];
            } else {
                combinedWorkforce = [...workforce];
            }

            // Calculate cost per week and total estimated cost for all entries
            let totalEstimatedCost = 0;
            let costPerWeek = 0;
            const workforceWithCost = combinedWorkforce.map(w => {
                const salaryPerDay = salaryPerDayMap[w.role] || 0;
                const thisCostPerWeek = w.workerAmount * salaryPerDay * 7;
                const totalCost = thisCostPerWeek * w.durationWeeks;
                costPerWeek += thisCostPerWeek;
                totalEstimatedCost += totalCost;
                return {
                    ...w,
                    salaryPerDay,
                    costPerWeek: thisCostPerWeek,
                    totalCost
                };
            });

            let result;
            if (existing) {
                // Update existing document
                existing.workforce = workforceWithCost;
                existing.costPerWeek = costPerWeek;
                existing.totalEstimatedCost = totalEstimatedCost;
                await existing.save();
                result = existing;
            } else {
                // Create new document
                const newWorkforce = new Workforce({
                    site: site._id,
                    workforce: workforceWithCost,
                    costPerWeek,
                    totalEstimatedCost
                });
                await newWorkforce.save();
                result = newWorkforce;
            }
            res.json({ message: "Workforce assigned successfully", workforce: result });
        }
    } catch (error) {
        res.status(500).json({ error: "Workforce assignment failed", details: error.message });
    }
};
