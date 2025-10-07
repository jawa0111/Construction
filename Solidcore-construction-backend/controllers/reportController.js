import siteRegister from "../models/site.js";
import UserRegister from "../models/supassign.js";
import Workforce from "../models/workforce.js";
import MaterialManagement from "../models/material.js";

// Helper function to calculate project duration in days
function calculateProjectDuration(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

// Generate comprehensive site report
export async function generateSiteReport(req, res) {
    try {
        // Check if user is authenticated
        if (req.user == null) {
            return res.status(401).json({ message: "Please login and try again" });
        }
        
        // Only admin can generate reports
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Only admin can generate reports" });
        }

        const { siteId } = req.query; // Can be SITE ID (string) or MongoDB _id

        let sites = [];
        
        // If siteId is provided, get specific site, otherwise get all sites
        if (siteId) {
            // Try to find by SITE ID field or by MongoDB _id
            const site = await siteRegister.findOne({
                $or: [
                    { "SITE ID": siteId },
                    { _id: siteId }
                ]
            });
            
            if (!site) {
                return res.status(404).json({ error: "Site not found" });
            }
            sites = [site];
        } else {
            // Get all sites
            sites = await siteRegister.find();
        }

        // Generate report for each site
        const reports = await Promise.all(sites.map(async (site) => {
            // Get assigned supervisor
            const supervisor = await UserRegister.findOne({
                "ASSIGNED SITE ID": site["SITE ID"]
            });

            // Get workforce data
            const workforce = await Workforce.findOne({
                site: site._id
            });

            // Get material data
            const materials = await MaterialManagement.findOne({
                site: site._id
            });

            // Calculate project duration
            const projectDuration = calculateProjectDuration(
                site["PROJECT START DATE"],
                site["PROJECT END DATE"]
            );

            // Calculate estimated labour cost
            const estimatedLabourCost = workforce ? workforce.totalEstimatedCost : 0;

            // Calculate estimated material cost
            const estimatedMaterialCost = materials ? materials.estimatedAverageCost : 0;

            // Prepare pie chart data for workforce by role
            let workforcePieChartData = [];
            if (workforce && workforce.workforce && workforce.workforce.length > 0) {
                // Calculate total workers
                const totalWorkers = workforce.workforce.reduce((sum, w) => sum + w.workerAmount, 0);
                
                // Create pie chart data with role distribution
                workforcePieChartData = workforce.workforce.map(w => ({
                    role: w.role,
                    workerCount: w.workerAmount,
                    percentage: ((w.workerAmount / totalWorkers) * 100).toFixed(2),
                    durationWeeks: w.durationWeeks
                }));
            }

            // Prepare bar chart data for materials by name
            let materialBarChartData = [];
            if (materials) {
                // Combine required and additional materials
                const allMaterials = [
                    ...(materials.requiredMaterials || []),
                    ...(materials.additionalMaterials || [])
                ];
                
                if (allMaterials.length > 0) {
                    materialBarChartData = allMaterials.map(m => ({
                        materialName: m.name,
                        quantity: m.quantity,
                        unit: m.unit,
                        selected: m.selected
                    }));
                }
            }

            // Build the report object
            return {
                "SITE NAME": site["SITE NAME"],
                "SITE ID": site["SITE ID"],
                "SITE TYPE": site["SITE TYPE"],
                "LOCATION": site.LOCATION,
                "CLIENT NAME": site["CLIENT NAME"],
                "CLIENT CONTACT NO": site["CLIENT CONTACT NO"],
                "ASSIGNED SUPERVISOR": supervisor ? {
                    "Name": supervisor["Name of the supervisor"],
                    "Supervisor ID": supervisor["supervisor ID"],
                    "Contact": supervisor["CONTACT NO"],
                    "Email": supervisor.EMAIL,
                    "Allocated Period": supervisor.allocatedPeriod
                } : "No supervisor assigned",
                "PROJECT SCALE": `${site["PROJECT SCALE"]} sq.ft`,
                "PROJECT START DATE": site["PROJECT START DATE"],
                "PROJECT END DATE": site["PROJECT END DATE"],
                "PROJECT DURATION": `${projectDuration} days`,
                "WORKFORCE DETAILS": workforce ? {
                    "Workforce": workforce.workforce,
                    "Cost Per Week": workforce.costPerWeek,
                    "Total Estimated Cost": workforce.totalEstimatedCost
                } : "No workforce data available",
                "ESTIMATED LABOUR COST": `Rs. ${estimatedLabourCost.toLocaleString()}`,
                "MATERIAL DETAILS": materials ? {
                    "Required Materials": materials.requiredMaterials,
                    "Additional Materials": materials.additionalMaterials,
                    "Estimated Average Cost": materials.estimatedAverageCost
                } : "No material data available",
                "ESTIMATED MATERIAL COST": `Rs. ${estimatedMaterialCost.toLocaleString()}`,
                "TOTAL ESTIMATED PROJECT COST": `Rs. ${(estimatedLabourCost + estimatedMaterialCost).toLocaleString()}`,
                "WORKFORCE PIE CHART DATA": workforcePieChartData.length > 0 ? workforcePieChartData : "No workforce data available for chart",
                "MATERIAL BAR CHART DATA": materialBarChartData.length > 0 ? materialBarChartData : "No material data available for chart",
                "Generated At": new Date().toISOString()
            };
        }));

        // Return single report or array of reports
        if (siteId) {
            res.json({
                success: true,
                report: reports[0]
            });
        } else {
            res.json({
                success: true,
                totalSites: reports.length,
                reports: reports
            });
        }

    } catch (error) {
        console.error("Error generating site report:", error);
        res.status(500).json({ 
            error: "Failed to generate site report",
            details: error.message 
        });
    }
}
