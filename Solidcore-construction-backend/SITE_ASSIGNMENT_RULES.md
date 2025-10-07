# Site Assignment Rules - Visual Guide

## 🎯 Core Principle
**ONE SITE = ONE SUPERVISOR** (but one supervisor can have many sites)

---

## ✅ Valid Assignment Scenarios

### Scenario 1: One Supervisor, Multiple Sites
```
SUP001 (John) ──┬──> SITE001 ✅
                ├──> SITE002 ✅
                ├──> SITE003 ✅
                └──> SITE004 ✅

Result: John manages 4 sites ✅
```

### Scenario 2: Multiple Supervisors, Different Sites
```
SUP001 (John) ──┬──> SITE001 ✅
                └──> SITE002 ✅

SUP002 (Jane) ──┬──> SITE003 ✅
                └──> SITE004 ✅

SUP003 (Bob)  ──┬──> SITE005 ✅
                └──> SITE006 ✅

Result: Each supervisor has their own sites ✅
```

---

## ❌ Invalid Assignment Scenarios

### Scenario 3: Two Supervisors to Same Site (BLOCKED!)
```
SUP001 (John) ────> SITE001 ✅ (First assignment succeeds)

SUP002 (Jane) ─X─> SITE001 ❌ (BLOCKED! Site already assigned)

Error: "Site SITE001 is already assigned to supervisor SUP001"
```

### Scenario 4: Attempting Duplicate Assignment
```
Current State:
SITE001 ──> SUP001 ✅

Admin tries:
SITE001 ──> SUP002 ❌

System Response: 
"❌ 409 Conflict: Site already assigned to another supervisor.
Please unassign SUP001 from SITE001 first."
```

---

## 🔄 Reassignment Process

### To Reassign a Site from SUP001 to SUP002:

**Step 1: Current State**
```
SITE001 ──> SUP001 (Assigned)
```

**Step 2: Unassign Current Supervisor**
```
DELETE /api/supassign/:assignmentId

SITE001 ──> [UNASSIGNED] (Available)
```

**Step 3: Assign New Supervisor**
```
POST /api/supassign/assign
{ "supervisorId": "SUP002", "siteId": "SITE001" }

SITE001 ──> SUP002 (Newly Assigned) ✅
```

---

## 📊 Real-World Example

### Construction Company with 3 Supervisors and 8 Sites

**Initial Assignments:**
```
┌─────────────┬──────────────────────────────────┐
│ Supervisor  │ Assigned Sites                   │
├─────────────┼──────────────────────────────────┤
│ SUP001      │ SITE001, SITE002, SITE003        │
│ SUP002      │ SITE004, SITE005                 │
│ SUP003      │ SITE006, SITE007, SITE008        │
└─────────────┴──────────────────────────────────┘
```

**What Supervisors Can Do:**
```
SUP001:
  ✅ Manage workforce at SITE001
  ✅ Manage materials at SITE002
  ✅ Manage workforce at SITE003
  ❌ Cannot access SITE004 (belongs to SUP002)
  ❌ Cannot access SITE006 (belongs to SUP003)

SUP002:
  ✅ Manage workforce at SITE004
  ✅ Manage materials at SITE005
  ❌ Cannot access SITE001 (belongs to SUP001)
  ❌ Cannot access SITE007 (belongs to SUP003)

SUP003:
  ✅ Manage workforce at SITE006
  ✅ Manage materials at SITE007
  ✅ Manage workforce at SITE008
  ❌ Cannot access SITE002 (belongs to SUP001)
  ❌ Cannot access SITE005 (belongs to SUP002)
```

---

## 🔐 Access Control Flow

### When Supervisor Tries to Manage Workforce:

```
Supervisor SUP001 → POST /api/workforce/assign
                    { "siteId": "SITE001", ... }
                              ↓
                    ┌─────────────────┐
                    │ Authentication  │
                    │ Check           │
                    └────────┬────────┘
                             ↓
                    ┌─────────────────┐
                    │ Site Access     │
                    │ Verification    │
                    └────────┬────────┘
                             ↓
            ┌────────────────┴────────────────┐
            ↓                                 ↓
    Is SUP001 assigned                  Is SUP001 NOT assigned
    to SITE001?                         to SITE001?
            ↓                                 ↓
    ✅ YES: Allow                      ❌ NO: Reject
    Assign workforce                   403 Forbidden
    200 OK                             "Not assigned to site"
```

---

## 📋 Quick Reference Table

| Action | Site State | Result |
|--------|-----------|--------|
| Assign SUP001 to SITE001 | SITE001 is unassigned | ✅ Success |
| Assign SUP001 to SITE002 | SITE002 is unassigned | ✅ Success |
| Assign SUP002 to SITE001 | SITE001 → SUP001 | ❌ Conflict: Already assigned |
| Unassign SUP001 from SITE001 | SITE001 → SUP001 | ✅ Success, SITE001 now free |
| Assign SUP002 to SITE001 | SITE001 is unassigned | ✅ Success |
| SUP001 manages SITE001 workforce | SUP001 → SITE001 | ✅ Success: Has access |
| SUP001 manages SITE003 workforce | SUP001 → SITE001, SITE002 | ❌ Forbidden: Not assigned |

---

## 🛡️ Database Protection

The database schema enforces this rule:

```javascript
"ASSIGNED SITE ID": {
    type: String,
    required: true,
    unique: true  // ← Prevents duplicate site assignments
}
```

**What this means:**
- MongoDB will automatically reject duplicate SITE IDs
- You can't accidentally assign a site to two supervisors
- Data integrity is maintained at the database level
- Even if application logic fails, the database prevents conflicts

---

## 💡 Common Questions

**Q: Can I assign one supervisor to multiple sites?**
A: ✅ Yes! A supervisor can be assigned to unlimited sites.

**Q: Can I assign multiple supervisors to one site?**
A: ❌ No! Each site can only have ONE supervisor at a time.

**Q: How do I change which supervisor manages a site?**
A: Unassign the current supervisor, then assign the new one.

**Q: What if I try to assign a supervisor to an already-assigned site?**
A: You'll get a 409 Conflict error with details about the current assignment.

**Q: Can a supervisor manage workforce/materials for any site?**
A: ❌ No! Only for sites assigned to them by the admin.

**Q: Can admin override this and access any site?**
A: ✅ Yes! Admins have full access to all sites and assignments.

---

## 🎓 Summary

### Golden Rules:
1. **One Site → One Supervisor** (strictly enforced)
2. **One Supervisor → Many Sites** (unlimited)
3. **Supervisors → Only Assigned Sites** (access control)
4. **Admins → All Sites** (full access)
