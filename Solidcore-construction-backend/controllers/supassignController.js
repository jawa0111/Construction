import SupAssign from '../models/supassign.js';
import SupRegister from '../models/supregister.js';
import SiteRegister from '../models/site.js';
import { checkSupervisorSiteAccess as checkAccess } from '../utils/supervisorAuth.js';

export const assignSupervisor = async (req, res) => {
    try {
        // Check if user is authenticated
        if (req.user == null) {
            return res.status(401).json({ message: "Please login and try again" });
        }
        // Allow only admin to assign supervisors
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Only admin can assign supervisors to sites" });
        }
        
        const { supervisorId, siteId, allocatedPeriod } = req.body;
        
        // Check if site is already assigned to another supervisor
        const existingAssignment = await SupAssign.findOne({ "ASSIGNED SITE ID": siteId });
        if (existingAssignment) {
            return res.status(409).json({ 
                error: "Site already assigned to another supervisor",
                message: `Site ${siteId} is already assigned to supervisor ${existingAssignment["supervisor ID"]} (${existingAssignment["Name of the supervisor"]})`,
                existingSupervisor: {
                    supervisorId: existingAssignment["supervisor ID"],
                    name: existingAssignment["Name of the supervisor"],
                    allocatedPeriod: existingAssignment.allocatedPeriod
                },
                hint: "Please unassign the current supervisor first or choose a different site"
            });
        }
        
        // Find supervisor by SUPERVISOR ID
        const supervisor = await SupRegister.findOne({ "SUPERVISOR ID": supervisorId });
        if (!supervisor) {
            return res.status(404).json({ error: "Supervisor not found. Please provide a valid supervisor ID." });
        }
        // Find site by SITE ID
        const site = await SiteRegister.findOne({ "SITE ID": siteId });
        if (!site) {
            return res.status(404).json({ error: "Site not found. Please provide a valid site ID." });
        }
        // Create supervisor assignment
        const newAssign = new SupAssign({
            "Name of the supervisor": supervisor.USERNAME,
            "supervisor ID": supervisor["SUPERVISOR ID"],
            NIC: supervisor.NIC,
            "ASSIGNED SITE ID": site["SITE ID"],
            allocatedPeriod,
            "CONTACT NO": supervisor["CONTACT NO"],
            EMAIL: supervisor["RECOVERY EMAIL"]
        });
        await newAssign.save();
        res.json({ message: "Supervisor assigned to site successfully", assignment: newAssign });
    } catch (error) {
        if (error.code === 11000) {
            // Duplicate key error - site already assigned
            return res.status(409).json({ 
                error: "Site already assigned",
                message: "This site is already assigned to a supervisor. Please unassign first.",
                details: error.message 
            });
        }
        res.status(500).json({ error: "Supervisor assignment failed", details: error.message });
    }
};

// Get all supervisor assignments - Admin only
export const getAllAssignments = async (req, res) => {
    try {
        // Check if user is authenticated
        if (req.user == null) {
            return res.status(401).json({ message: "Please login and try again" });
        }
        // Allow only admin to view all assignments
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Only admin can view supervisor assignments" });
        }
        
        const assignments = await SupAssign.find();
        res.json(assignments);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve supervisor assignments", details: error.message });
    }
};

// Update supervisor assignment - Admin only
export const updateAssignment = async (req, res) => {
    try {
        // Check if user is authenticated
        if (req.user == null) {
            return res.status(401).json({ message: "Please login and try again" });
        }
        // Allow only admin to update assignments
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Only admin can update supervisor assignments" });
        }
        
        const { id } = req.params;
        const updateData = req.body;
        
        const updatedAssignment = await SupAssign.findByIdAndUpdate(id, updateData, { new: true });
        
        if (!updatedAssignment) {
            return res.status(404).json({ error: "Supervisor assignment not found" });
        }
        
        res.json({ message: "Supervisor assignment updated successfully", assignment: updatedAssignment });
    } catch (error) {
        res.status(500).json({ error: "Failed to update supervisor assignment", details: error.message });
    }
};

// Delete supervisor assignment - Admin only
export const deleteAssignment = async (req, res) => {
    try {
        // Check if user is authenticated
        if (req.user == null) {
            return res.status(401).json({ message: "Please login and try again" });
        }
        // Allow only admin to delete assignments
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Only admin can delete supervisor assignments" });
        }
        
        const { id } = req.params;
        
        const deletedAssignment = await SupAssign.findByIdAndDelete(id);
        
        if (!deletedAssignment) {
            return res.status(404).json({ error: "Supervisor assignment not found" });
        }
        
        res.json({ message: "Supervisor assignment deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete supervisor assignment", details: error.message });
    }
};

// Get assigned sites for a supervisor
export const getSupervisorAssignedSites = async (req, res) => {
    try {
        // Check if user is authenticated
        if (req.user == null) {
            return res.status(401).json({ message: "Please login and try again" });
        }
        
        let supervisorId;
        
        // If admin is requesting, they can query by ID parameter
        if (req.user.role === "admin" && req.params.supervisorId) {
            supervisorId = req.params.supervisorId;
        } 
        // If supervisor is requesting, use their own ID from token
        else if (req.user["SUPERVISOR ID"]) {
            supervisorId = req.user["SUPERVISOR ID"];
        } else {
            return res.status(403).json({ message: "Unauthorized access" });
        }
        
        // Find all site assignments for this supervisor
        const assignments = await SupAssign.find({ "supervisor ID": supervisorId });
        
        if (!assignments || assignments.length === 0) {
            return res.json({ 
                message: "No sites assigned to this supervisor", 
                assignedSites: [] 
            });
        }
        
        res.json({ 
            supervisorId,
            assignedSites: assignments.map(a => a["ASSIGNED SITE ID"]),
            assignments 
        });
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve assigned sites", details: error.message });
    }
};

// Get supervisor assigned to a specific site
export const getSiteAssignedSupervisor = async (req, res) => {
    try {
        // Check if user is authenticated
        if (req.user == null) {
            return res.status(401).json({ message: "Please login and try again" });
        }
        
        const { siteId } = req.params;
        
        // Find assignment for this site
        const assignment = await SupAssign.findOne({ "ASSIGNED SITE ID": siteId });
        
        if (!assignment) {
            return res.json({ 
                message: "No supervisor assigned to this site", 
                siteId,
                assignment: null 
            });
        }
        
        res.json({ 
            siteId,
            supervisorId: assignment["supervisor ID"],
            supervisorName: assignment["Name of the supervisor"],
            assignment 
        });
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve site assignment", details: error.message });
    }
};
