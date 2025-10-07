import siteRegister from "../models/site.js";


export function registerSite(req, res) {
    const data = req.body;
    const newSite = new siteRegister(data);
    
    newSite.save()
        .then(() => {
            res.json({ success: true, message: "Site Registered Successfully" });
        })
        .catch((error) => {
            console.error('Error saving site:', error);
            res.status(500).json({ 
                success: false, 
                error: "Site registration failed",
                details: error.message,
                validationErrors: error.errors
            });
        });
}

// Get all sites
export function getAllSites(req, res) {
    siteRegister.find()
        .then((sites) => {
            res.json(sites);
        })
        .catch((error) => {
            res.status(500).json({ error: "Failed to retrieve sites" });
        });
}

// Update site by ID
export function updateSite(req, res) {
    
    const { id } = req.params;
    const updateData = req.body;
    
    siteRegister.findByIdAndUpdate(id, updateData, { new: true })
        .then((updatedSite) => {
            if (!updatedSite) {
                res.status(404).json({ error: "Site not found" });
            } else {
                res.json({ message: "Site updated successfully", site: updatedSite });
            }
        })
        .catch((error) => {
            res.status(500).json({ error: "Failed to update site" });
        });
}

// Delete site by ID
export function deleteSite(req, res) {
    
    const { id } = req.params;
    
    siteRegister.findByIdAndDelete(id)
        .then((deletedSite) => {
            if (!deletedSite) {
                res.status(404).json({ error: "Site not found" });
            } else {
                res.json({ message: "Site deleted successfully" });
            }
        })
        .catch((error) => {
            res.status(500).json({ error: "Failed to delete site" });
        });
}

// (site CRUD functions only - report functionality moved to controllers/reportController.js)

