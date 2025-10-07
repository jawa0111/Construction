import SupAssign from '../models/supassign.js';

/**
 * Middleware to check if a supervisor has access to a specific site
 * This ensures supervisors can only manage workforce and materials for their assigned sites
 */
export const verifySupervisorSiteAccess = async (req, res, next) => {
    try {
        // Check if user is authenticated
        if (!req.user) {
            return res.status(401).json({ message: "Please login and try again" });
        }

        // Admin has access to all sites
        if (req.user.role === "admin") {
            return next();
        }

        // Check if user is a supervisor
        if (!req.user["SUPERVISOR ID"] || !req.user["SUPERVISOR ID"].startsWith("SUP")) {
            return res.status(403).json({ message: "Only supervisors can perform this action" });
        }

        // Get siteId from request body or params
        const siteId = req.body.siteId || req.params.siteId;
        
        if (!siteId) {
            return res.status(400).json({ message: "Site ID is required" });
        }

        // Check if supervisor is assigned to this site
        const assignment = await SupAssign.findOne({
            "supervisor ID": req.user["SUPERVISOR ID"],
            "ASSIGNED SITE ID": siteId
        });

        if (!assignment) {
            return res.status(403).json({
                message: "Access denied. You are not assigned to this site.",
                supervisorId: req.user["SUPERVISOR ID"],
                requestedSite: siteId,
                hint: "Contact admin to get assigned to this site"
            });
        }

        // Supervisor has access, proceed
        next();
    } catch (error) {
        res.status(500).json({ 
            error: "Failed to verify site access", 
            details: error.message 
        });
    }
};

/**
 * Helper function to get all sites assigned to a supervisor
 */
export const getSupervisorSites = async (supervisorId) => {
    try {
        const assignments = await SupAssign.find({ "supervisor ID": supervisorId });
        return assignments.map(a => a["ASSIGNED SITE ID"]);
    } catch (error) {
        throw new Error("Failed to fetch supervisor sites: " + error.message);
    }
};

/**
 * Helper function to check if supervisor has access to a site
 */
export const checkSupervisorSiteAccess = async (supervisorId, siteId) => {
    try {
        const assignment = await SupAssign.findOne({
            "supervisor ID": supervisorId,
            "ASSIGNED SITE ID": siteId
        });
        return assignment !== null;
    } catch (error) {
        throw new Error("Failed to check site access: " + error.message);
    }
};
