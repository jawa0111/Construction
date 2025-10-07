# Site Report API Flow Diagram

## Request Flow

```
┌─────────────┐
│   Client    │
│ (Frontend)  │
└──────┬──────┘
       │
       │ GET /api/siteRegister/report?siteId=SITE001
       │ Authorization: Bearer <admin_token>
       │
       ▼
┌─────────────────────────────────────────┐
│         Express Middleware              │
│  (JWT Authentication in index.js)       │
│  - Validates JWT token                  │
│  - Extracts user info (role: "admin")   │
│  - Sets req.user                        │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│      Route Handler                      │
│   (routes/siteRoute.js)                 │
│   GET /report → generateSiteReport()    │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│    Controller Function                  │
│  (controllers/siteController.js)        │
│  generateSiteReport()                   │
│                                         │
│  1. Check Authentication                │
│     ├─ If req.user is null → 401       │
│     └─ If role != "admin" → 403        │
│                                         │
│  2. Get siteId from query params        │
│     ├─ If provided → find specific site│
│     └─ If not → get all sites          │
│                                         │
│  3. For each site, query:               │
│     ├─ Site data (siteRegister)        │
│     ├─ Supervisor (UserRegister)       │
│     ├─ Workforce data (Workforce)      │
│     └─ Material data (MaterialMgmt)    │
│                                         │
│  4. Calculate:                          │
│     ├─ Project duration (days)         │
│     ├─ Labour cost                     │
│     ├─ Material cost                   │
│     └─ Total cost                      │
│                                         │
│  5. Build report object                 │
│                                         │
│  6. Return response                     │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│          Response                       │
│  {                                      │
│    "success": true,                     │
│    "report": {                          │
│      "SITE NAME": "...",                │
│      "SITE ID": "...",                  │
│      "ASSIGNED SUPERVISOR": {...},      │
│      "PROJECT DURATION": "351 days",    │
│      "ESTIMATED LABOUR COST": "Rs...",  │
│      "ESTIMATED MATERIAL COST": "Rs..", │
│      "TOTAL ESTIMATED COST": "Rs..."    │
│    }                                    │
│  }                                      │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────┐
│   Client    │
│  Receives   │
│   Report    │
└─────────────┘
```

---

## Database Queries Flow

```
┌──────────────────────┐
│  siteRegister        │
│  Collection          │
│                      │
│  Find site by:       │
│  - SITE ID or        │
│  - MongoDB _id       │
└──────┬───────────────┘
       │
       ├─────────────────────┬──────────────────┬─────────────────┐
       │                     │                  │                 │
       ▼                     ▼                  ▼                 ▼
┌─────────────┐      ┌──────────────┐   ┌─────────────┐  ┌──────────────┐
│UserRegister │      │  Workforce   │   │  Material   │  │ Calculate    │
│ (Supervisor)│      │  Collection  │   │ Management  │  │ Duration     │
│             │      │              │   │ Collection  │  │              │
│ Find by:    │      │ Find by:     │   │ Find by:    │  │ End - Start  │
│ ASSIGNED    │      │ site._id     │   │ site._id    │  │ = X days     │
│ SITE ID     │      │              │   │             │  │              │
└─────┬───────┘      └──────┬───────┘   └─────┬───────┘  └──────┬───────┘
      │                     │                  │                 │
      │                     │                  │                 │
      └─────────────────────┴──────────────────┴─────────────────┘
                                    │
                                    ▼
                          ┌──────────────────┐
                          │  Aggregate Data  │
                          │  into Report     │
                          └──────────────────┘
```

---

## Data Aggregation

```
Site Data               Supervisor Data          Workforce Data           Material Data
    │                         │                        │                      │
    │                         │                        │                      │
    ├─ SITE NAME              ├─ Name                  ├─ Roles               ├─ Required Materials
    ├─ SITE ID                ├─ Supervisor ID         ├─ Worker Amount       ├─ Additional Materials
    ├─ SITE TYPE              ├─ Contact               ├─ Duration Weeks      ├─ Estimated Cost
    ├─ LOCATION               ├─ Email                 ├─ Cost Per Week       │
    ├─ CLIENT NAME            └─ Allocated Period      └─ Total Cost          │
    ├─ CLIENT CONTACT                                                         │
    ├─ PROJECT SCALE                                                          │
    ├─ START DATE                                                             │
    └─ END DATE                                                               │
         │
         └──► Calculate Duration
                    │
                    └────────────────┬──────────────────┬───────────────────┐
                                     │                  │                   │
                                     ▼                  ▼                   ▼
                              Labour Cost         Material Cost      Total Cost
                                   │                   │                   │
                                   └───────────────────┴───────────────────┘
                                                       │
                                                       ▼
                                              ┌─────────────────┐
                                              │  Final Report   │
                                              │  JSON Response  │
                                              └─────────────────┘
```

---

## Authentication & Authorization Flow

```
1. User Login
   │
   ▼
┌──────────────────┐
│ POST /admin/login│
│                  │
│ username: admin  │
│ password: ****   │
└────────┬─────────┘
         │
         ▼
┌─────────────────────────┐
│  Verify Credentials     │
│  - Check username       │
│  - Compare password     │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Generate JWT Token     │
│  {                      │
│    role: "admin",       │
│    username: "admin"    │
│  }                      │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Return Token to Client │
│  { token: "eyJhb..." }  │
└────────┬────────────────┘
         │
         │
         ▼

2. Generate Report Request
   │
   ▼
┌──────────────────────────┐
│ GET /api/siteRegister/   │
│     report?siteId=X      │
│                          │
│ Header:                  │
│ Authorization: Bearer    │
│ <token>                  │
└────────┬─────────────────┘
         │
         ▼
┌─────────────────────────┐
│  JWT Middleware         │
│  - Extract token        │
│  - Verify signature     │
│  - Check expiration     │
│  - Check blacklist      │
│  - Decode payload       │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Set req.user           │
│  {                      │
│    role: "admin",       │
│    username: "admin"    │
│  }                      │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Controller Checks      │
│  ✓ req.user exists?     │
│  ✓ req.user.role =      │
│    "admin"?             │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Process Request        │
│  Generate Report        │
└─────────────────────────┘
```

---

## Error Handling Flow

```
Request
   │
   ▼
┌────────────────────┐
│ Is token present?  │
└───┬────────────┬───┘
    │            │
   NO           YES
    │            │
    ▼            ▼
 ┌────┐    ┌──────────────┐
 │401 │    │ Is token     │
 │    │    │ valid?       │
 └────┘    └───┬──────┬───┘
               │      │
              NO     YES
               │      │
               ▼      ▼
            ┌────┐  ┌──────────────┐
            │401 │  │ Is user      │
            │    │  │ admin?       │
            └────┘  └───┬──────┬───┘
                        │      │
                       NO     YES
                        │      │
                        ▼      ▼
                     ┌────┐  ┌──────────────┐
                     │403 │  │ Is siteId    │
                     │    │  │ valid?       │
                     └────┘  └───┬──────┬───┘
                                 │      │
                                NO     YES
                                 │      │
                                 ▼      ▼
                              ┌────┐  ┌──────────┐
                              │404 │  │ Generate │
                              │    │  │ Report   │
                              └────┘  │ Success  │
                                      │ 200      │
                                      └──────────┘
```

---

## Complete System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend Application                     │
│  (React, Angular, Vue, or any HTTP client)                      │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ HTTP Requests
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                      Express.js Server                          │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Middleware Stack                           │   │
│  │  1. body-parser (JSON parsing)                          │   │
│  │  2. JWT verification & token blacklist check            │   │
│  │  3. User extraction (req.user)                          │   │
│  └─────────────────────────────────────────────────────────┘   │
│                            │                                    │
│  ┌─────────────────────────▼─────────────────────────────┐     │
│  │                    Routes                             │     │
│  │  /api/admin          - Admin login/logout             │     │
│  │  /api/siteRegister   - Site CRUD + Report             │     │
│  │  /api/supRegister    - Supervisor registration        │     │
│  │  /api/supassign      - Supervisor assignment          │     │
│  │  /api/workforce      - Workforce management           │     │
│  │  /api/material       - Material management            │     │
│  └─────────────────────────┬───────────────────────────┘       │
│                            │                                    │
│  ┌─────────────────────────▼─────────────────────────────┐     │
│  │                  Controllers                          │     │
│  │  - siteController (with generateSiteReport)           │     │
│  │  - supregisterController                              │     │
│  │  - supassignController                                │     │
│  │  - workforceController                                │     │
│  │  - materialController                                 │     │
│  └─────────────────────────┬───────────────────────────┘       │
│                            │                                    │
│  ┌─────────────────────────▼─────────────────────────────┐     │
│  │                     Models                            │     │
│  │  - siteRegister      (Site schema)                    │     │
│  │  - UserRegister      (Supervisor schema)              │     │
│  │  - Workforce         (Workforce schema)               │     │
│  │  - MaterialManagement (Material schema)               │     │
│  └─────────────────────────┬───────────────────────────┘       │
└────────────────────────────┼────────────────────────────────────┘
                             │
                             │ Mongoose ODM
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                      MongoDB Database                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ siteregisters│  │userregisters │  │  workforces  │          │
│  │  Collection  │  │  Collection  │  │  Collection  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐                                               │
│  │materialmanag.│                                               │
│  │  Collection  │                                               │
│  └──────────────┘                                               │
└─────────────────────────────────────────────────────────────────┘
```

This visual representation shows how the site report feature integrates seamlessly with your existing architecture!
