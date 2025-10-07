# Supervisor Site Access Control System

## Overview
This system ensures that:
1. **Only ONE supervisor can be assigned to a specific site at any time** (Site Exclusivity)
2. **A supervisor can be assigned to MULTIPLE different sites** (Multi-Site Management)
3. **Supervisors can only manage workforce and materials for their assigned sites** (Access Control)

## Key Rules

### 🔒 Site Exclusivity Rule
- **SITE001** can only be assigned to **one supervisor** (e.g., SUP001)
- If **SUP001** is assigned to **SITE001**, then **SUP002** CANNOT be assigned to **SITE001**
- To assign **SUP002** to **SITE001**, you must first unassign **SUP001** from **SITE001**

### ✅ Multi-Site Assignment Rule
- **SUP001** can be assigned to **SITE001**, **SITE002**, **SITE003**, etc.
- **SUP002** can be assigned to **SITE004**, **SITE005**, **SITE006**, etc.
- Each supervisor can manage multiple sites (no limit)

### 🎯 Access Control Rule
- Supervisors can ONLY manage workforce and materials for sites they are assigned to
- Attempting to access non-assigned sites returns **403 Forbidden**

## Real-World Example

### Scenario:
```
✅ Admin assigns SUP001 to SITE001  → SUCCESS
✅ Admin assigns SUP001 to SITE002  → SUCCESS (same supervisor, different site)
✅ Admin assigns SUP001 to SITE003  → SUCCESS (same supervisor, different site)

❌ Admin tries to assign SUP002 to SITE001 → FAILED!
   Error: "SITE001 is already assigned to SUP001"
   
✅ Admin unassigns SUP001 from SITE001 → SUCCESS
✅ Admin assigns SUP002 to SITE001 → SUCCESS (now available)

✅ Admin assigns SUP002 to SITE004 → SUCCESS (different site)
✅ Admin assigns SUP002 to SITE005 → SUCCESS (different site)
```

### Result:
- **SUP001** manages: SITE002, SITE003
- **SUP002** manages: SITE001, SITE004, SITE005

## Database Changes

### Modified: `models/supassign.js`
```javascript
"ASSIGNED SITE ID": {
    type: String,
    required: true,
    unique: true  // ← THIS ENFORCES ONE SUPERVISOR PER SITE
}
```

**This ensures:**
- Each site can only appear once in the assignments table
- Only one supervisor can be responsible for a site at a time
- Database-level constraint prevents conflicts

## API Endpoints

### 1. Assign Supervisor to Site (Admin Only)

**Endpoint:** `POST /api/supassign/assign`

**Authentication:** Required (Admin)

**Request:**
```json
{
  "supervisorId": "SUP001",
  "siteId": "SITE001",
  "allocatedPeriod": {
    "from": "2025-01-01",
    "to": "2025-12-31"
  }
}
```

**Success Response:**
```json
{
  "message": "Supervisor assigned to site successfully",
  "assignment": {
    "Name of the supervisor": "John Doe",
    "supervisor ID": "SUP001",
    "ASSIGNED SITE ID": "SITE001",
    "allocatedPeriod": {
      "from": "2025-01-01",
      "to": "2025-12-31"
    }
  }
}
```

**Error Response (Site Already Assigned):**
```json
{
  "error": "Site already assigned to another supervisor",
  "message": "Site SITE001 is already assigned to supervisor SUP002 (Jane Smith)",
  "existingSupervisor": {
    "supervisorId": "SUP002",
    "name": "Jane Smith",
    "allocatedPeriod": {
      "from": "2025-01-01",
      "to": "2025-12-31"
    }
  },
  "hint": "Please unassign the current supervisor first or choose a different site"
}
```

### 2. Get Supervisor's Assigned Sites

**Endpoint (Supervisor):** `GET /api/supassign/my-sites`
**Endpoint (Admin):** `GET /api/supassign/supervisor/:supervisorId`

**Authentication:** Required (Supervisor or Admin)

**Response:**
```json
{
  "supervisorId": "SUP001",
  "assignedSites": ["SITE001", "SITE002", "SITE003"],
  "assignments": [
    {
      "Name of the supervisor": "John Doe",
      "supervisor ID": "SUP001",
      "ASSIGNED SITE ID": "SITE001",
      "allocatedPeriod": {
        "from": "2025-01-01",
        "to": "2025-12-31"
      },
      "CONTACT NO": "0771234567",
      "EMAIL": "john@example.com"
    }
  ]
}
```

### 3. Get Supervisor Assigned to a Site

**Endpoint:** `GET /api/supassign/site/:siteId`

**Authentication:** Required

**Response (Site Has Supervisor):**
```json
{
  "siteId": "SITE001",
  "supervisorId": "SUP001",
  "supervisorName": "John Doe",
  "assignment": {
    "Name of the supervisor": "John Doe",
    "supervisor ID": "SUP001",
    "ASSIGNED SITE ID": "SITE001",
    "allocatedPeriod": {
      "from": "2025-01-01",
      "to": "2025-12-31"
    }
  }
}
```

**Response (Site Has No Supervisor):**
```json
{
  "message": "No supervisor assigned to this site",
  "siteId": "SITE001",
  "assignment": null
}
```

### 4. Unassign Supervisor from Site (Admin Only)

**Endpoint:** `DELETE /api/supassign/:id`

**Authentication:** Required (Admin)

**Response:**
```json
{
  "message": "Supervisor assignment deleted successfully"
}
```

### 5. Assign Workforce (Supervisor Only)

**Endpoint:** `POST /api/workforce/assign`

**Authentication:** Required (Supervisor)

**Access Control:** Supervisor must be assigned to the site

**Request:**
```json
{
  "siteId": "SITE001",
  "workforce": [
    {
      "role": "Mason (Bricklayer)",
      "workerAmount": 5,
      "durationWeeks": 12
    }
  ]
}
```

**Error Response (No Access):**
```json
{
  "message": "You are not assigned to this site. Only admin-assigned sites can be managed.",
  "supervisorId": "SUP001",
  "requestedSite": "SITE999"
}
```

### 6. Assign Materials (Supervisor Only)

**Endpoint:** `POST /api/material/register`

**Authentication:** Required (Supervisor)

**Access Control:** Supervisor must be assigned to the site

**Request:**
```json
{
  "siteId": "SITE001",
  "requiredMaterials": [
    {
      "name": "Cement",
      "unit": "bags",
      "quantity": 100
    }
  ],
  "additionalMaterials": []
}
```

**Error Response (No Access):**
```json
{
  "message": "You are not assigned to this site. Only admin-assigned sites can be managed.",
  "supervisorId": "SUP001",
  "requestedSite": "SITE999"
}
```

## Utility Functions

### Location: `utils/supervisorAuth.js`

### 1. `checkSupervisorSiteAccess(supervisorId, siteId)`
**Purpose:** Check if a supervisor has access to a specific site
**Returns:** `Boolean` - true if assigned, false otherwise

**Usage:**
```javascript
import { checkSupervisorSiteAccess } from '../utils/supervisorAuth.js';

const hasAccess = await checkSupervisorSiteAccess("SUP001", "SITE001");
if (!hasAccess) {
  return res.status(403).json({ message: "Access denied" });
}
```

### 2. `getSupervisorSites(supervisorId)`
**Purpose:** Get all sites assigned to a supervisor
**Returns:** `Array<String>` - Array of site IDs

**Usage:**
```javascript
import { getSupervisorSites } from '../utils/supervisorAuth.js';

const sites = await getSupervisorSites("SUP001");
// Returns: ["SITE001", "SITE002", "SITE003"]
```

### 3. `verifySupervisorSiteAccess` (Middleware)
**Purpose:** Express middleware to verify site access before processing request
**Usage:** Add to route definition

**Example:**
```javascript
import { verifySupervisorSiteAccess } from '../utils/supervisorAuth.js';

router.post('/assign', verifySupervisorSiteAccess, assignWorkforce);
```

## Updated Controllers

### 1. `workforceController.js`
- Added site access verification before assigning workforce
- Returns detailed error message if supervisor lacks access

### 2. `materialController.js`
- Added site access verification before assigning materials
- Returns detailed error message if supervisor lacks access

### 3. `supassignController.js`
- Added `getSupervisorAssignedSites` function
- Allows supervisors to view their assigned sites
- Allows admins to view any supervisor's assigned sites

## Workflow Examples

### Example 1: Admin Assigns Supervisors to Sites

**Step 1:** Admin assigns SUP001 to SITE001
```bash
POST /api/supassign/assign
{
  "supervisorId": "SUP001",
  "siteId": "SITE001",
  "allocatedPeriod": { "from": "2025-01-01", "to": "2025-12-31" }
}
✅ SUCCESS: SUP001 → SITE001
```

**Step 2:** Admin assigns SUP001 to SITE002
```bash
POST /api/supassign/assign
{
  "supervisorId": "SUP001",
  "siteId": "SITE002",
  "allocatedPeriod": { "from": "2025-02-01", "to": "2025-11-30" }
}
✅ SUCCESS: SUP001 → SITE002
```

**Step 3:** Admin tries to assign SUP002 to SITE001 (Already assigned!)
```bash
POST /api/supassign/assign
{
  "supervisorId": "SUP002",
  "siteId": "SITE001",
  "allocatedPeriod": { "from": "2025-01-01", "to": "2025-12-31" }
}
❌ FAILED: 409 Conflict
{
  "error": "Site already assigned to another supervisor",
  "message": "Site SITE001 is already assigned to supervisor SUP001",
  "hint": "Please unassign the current supervisor first"
}
```

**Step 4:** Admin unassigns SUP001 from SITE001
```bash
DELETE /api/supassign/:assignmentId
✅ SUCCESS: SITE001 is now available
```

**Step 5:** Admin assigns SUP002 to SITE001 (Now available)
```bash
POST /api/supassign/assign
{
  "supervisorId": "SUP002",
  "siteId": "SITE001",
  "allocatedPeriod": { "from": "2025-03-01", "to": "2025-12-31" }
}
✅ SUCCESS: SUP002 → SITE001
```

### Example 2: Supervisor Managing Multiple Sites

1. **Admin assigns supervisor to sites:**
```bash
POST /api/supassign/assign
{
  "supervisorId": "SUP001",
  "siteId": "SITE001",
  "allocatedPeriod": { "from": "2025-01-01", "to": "2025-12-31" }
}

POST /api/supassign/assign
{
  "supervisorId": "SUP001",
  "siteId": "SITE002",
  "allocatedPeriod": { "from": "2025-02-01", "to": "2025-11-30" }
}
```

2. **Supervisor logs in and checks assigned sites:**
```bash
GET /api/supassign/my-sites
Authorization: Bearer <supervisor_token>

Response:
{
  "supervisorId": "SUP001",
  "assignedSites": ["SITE001", "SITE002"]
}
```

3. **Supervisor manages workforce for SITE001 (Success):**
```bash
POST /api/workforce/assign
Authorization: Bearer <supervisor_token>
{
  "siteId": "SITE001",
  "workforce": [...]
}

Response: 200 OK
```

4. **Supervisor tries to manage SITE999 (Failure):**
```bash
POST /api/workforce/assign
Authorization: Bearer <supervisor_token>
{
  "siteId": "SITE999",
  "workforce": [...]
}

Response: 403 Forbidden
{
  "message": "You are not assigned to this site...",
  "supervisorId": "SUP001",
  "requestedSite": "SITE999"
}
```

## Assignment Rules Summary

| Scenario | Allowed? | Example |
|----------|----------|---------|
| Assign SUP001 to SITE001 | ✅ Yes | First assignment |
| Assign SUP001 to SITE002 | ✅ Yes | Same supervisor, different site |
| Assign SUP001 to SITE003 | ✅ Yes | Same supervisor, different site |
| Assign SUP002 to SITE001 | ❌ No | SITE001 already has SUP001 |
| Assign SUP002 to SITE004 | ✅ Yes | Different supervisor, different site |
| Reassign SITE001: SUP001 → SUP002 | ✅ Yes* | *Must unassign SUP001 first, then assign SUP002 |

## Security Benefits

1. **Site Ownership:** Clear accountability - only one supervisor per site
2. **Conflict Prevention:** Prevents multiple supervisors from managing the same site
3. **Audit Trail:** All assignments are tracked in the database
4. **Flexibility:** Admins can easily reassign sites by unassigning and reassigning
5. **Scalability:** A supervisor can manage unlimited sites
6. **Access Control:** Supervisors can't access sites they're not assigned to
7. **Clear Errors:** Informative error messages guide admins

## Testing Checklist

- [ ] ✅ Supervisor can be assigned to multiple sites
- [ ] ❌ Two supervisors cannot be assigned to the same site
- [ ] ✅ Supervisor can view all their assigned sites
- [ ] ✅ Supervisor can assign workforce to assigned site
- [ ] ✅ Supervisor can assign materials to assigned site
- [ ] ❌ Supervisor cannot access non-assigned sites
- [ ] ✅ Admin can view which supervisor is assigned to a site
- [ ] ✅ Admin can reassign a site (unassign + assign)
- [ ] ✅ Admin receives clear error when trying to assign already-assigned site
- [ ] ✅ Database prevents duplicate site assignments at schema level

## Future Enhancements

1. **Time-based Access:** Check `allocatedPeriod` to verify if assignment is currently active
2. **Permission Levels:** Different levels of access (read-only, full access)
3. **Site History:** Track supervisor changes over time
4. **Notifications:** Alert supervisors when assigned to new sites
5. **Bulk Operations:** Assign multiple supervisors to multiple sites at once
