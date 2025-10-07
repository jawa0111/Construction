# Site Report Testing Guide

## Testing the Site Report API

### Prerequisites
1. Admin account credentials
2. API testing tool (Postman, Thunder Client, or cURL)
3. Backend server running
4. At least one site registered in the database

## Step-by-Step Testing

### Step 1: Admin Login

**Endpoint:** `POST /api/admin/login`

**Request Body:**
```json
{
  "username": "admin",
  "password": "your_admin_password"
}
```

**Expected Response:**
```json
{
  "message": "Admin login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Save the token** - You'll need it for all subsequent requests.

---

### Step 2: Test Report Generation for All Sites

**Endpoint:** `GET /api/siteRegister/report`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "totalSites": 3,
  "reports": [...]
}
```

---

### Step 3: Test Report Generation for Specific Site

**Endpoint:** `GET /api/siteRegister/report?siteId=SITE001`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "report": {
    "SITE NAME": "...",
    "SITE ID": "SITE001",
    ...
  }
}
```

---

### Step 4: Test Error Cases

#### 4.1 Test Without Authentication
**Endpoint:** `GET /api/siteRegister/report`

**Headers:** None or invalid token

**Expected Response:**
```json
{
  "message": "Please login and try again"
}
```

#### 4.2 Test with Non-Admin User
If you have supervisor login functionality, test with a supervisor token.

**Expected Response:**
```json
{
  "message": "Only admin can generate reports"
}
```

#### 4.3 Test with Invalid Site ID
**Endpoint:** `GET /api/siteRegister/report?siteId=INVALID123`

**Expected Response:**
```json
{
  "error": "Site not found"
}
```

---

## Sample Test Data Setup

If you need to create test data, here's a quick setup:

### 1. Create a Site
```json
POST /api/siteRegister
Authorization: Bearer ADMIN_TOKEN

{
  "SITE NAME": "Test Construction Site",
  "SITE ID": "SITE001",
  "SITE TYPE": "Residential",
  "LOCATION": "Colombo 07",
  "PROJECT SCALE": 10000,
  "PROJECT START DATE": "2025-01-01",
  "PROJECT END DATE": "2025-12-31",
  "CLIENT NAME": "Test Client",
  "CLIENT CONTACT NO": "+94771234567"
}
```

### 2. Assign a Supervisor (Optional)
```json
POST /api/supassign
Authorization: Bearer ADMIN_TOKEN

{
  "Name of the supervisor": "John Doe",
  "supervisor ID": "SUP001",
  "ASSIGNED SITE ID": "SITE001",
  "NIC": "912345678V",
  "allocatedPeriod": {
    "from": "2025-01-01",
    "to": "2025-12-31"
  },
  "CONTACT NO": "+94779876543",
  "EMAIL": "john@example.com"
}
```

### 3. Add Workforce Data (Optional)
```json
POST /api/workforce
Authorization: Bearer ADMIN_TOKEN or SUPERVISOR_TOKEN

{
  "site": "MONGODB_SITE_ID",
  "workforce": [
    {
      "role": "Carpenter",
      "workerAmount": 5,
      "durationWeeks": 10,
      "selected": true
    }
  ],
  "costPerWeek": 50000,
  "totalEstimatedCost": 500000
}
```

### 4. Add Material Data (Optional)
```json
POST /api/material
Authorization: Bearer ADMIN_TOKEN or SUPERVISOR_TOKEN

{
  "site": "MONGODB_SITE_ID",
  "requiredMaterials": [
    {
      "name": "Cement",
      "unit": "bags",
      "quantity": 100,
      "selected": true
    }
  ],
  "additionalMaterials": [],
  "estimatedAverageCost": 250000
}
```

---

## Using Postman

### Setting up Environment Variables
1. Create a new environment in Postman
2. Add these variables:
   - `base_url`: `http://localhost:3000` (or your server URL)
   - `admin_token`: (leave empty, will be set after login)

### Test Collection Structure
```
Site Report Tests
├── 1. Admin Login
│   └── Set admin_token from response
├── 2. Get All Site Reports
│   └── Use {{admin_token}}
├── 3. Get Specific Site Report
│   └── Use {{admin_token}} with siteId param
├── 4. Test Without Auth (Should Fail)
└── 5. Test Invalid Site ID (Should Fail)
```

---

## Using cURL

### 1. Login
```bash
curl -X POST http://localhost:3000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"your_password"}'
```

### 2. Get All Reports (replace TOKEN)
```bash
curl -X GET "http://localhost:3000/api/siteRegister/report" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 3. Get Specific Report (replace TOKEN and SITE_ID)
```bash
curl -X GET "http://localhost:3000/api/siteRegister/report?siteId=SITE001" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Using Thunder Client (VS Code Extension)

1. Install Thunder Client extension
2. Create a new request
3. Set method to `GET`
4. URL: `http://localhost:3000/api/siteRegister/report`
5. Add header: `Authorization: Bearer YOUR_TOKEN`
6. Click Send

---

## Verification Checklist

- [ ] Admin can login successfully
- [ ] Admin can generate report for all sites
- [ ] Admin can generate report for specific site (by SITE ID)
- [ ] Admin can generate report for specific site (by MongoDB _id)
- [ ] Unauthenticated requests are rejected (401)
- [ ] Non-admin requests are rejected (403)
- [ ] Invalid site ID returns 404 error
- [ ] Report includes all required fields
- [ ] Project duration is calculated correctly
- [ ] Labour cost is displayed correctly
- [ ] Material cost is displayed correctly
- [ ] Total cost is sum of labour and material
- [ ] Supervisor information is shown when assigned
- [ ] "No supervisor assigned" message when no supervisor
- [ ] "No workforce data available" when no workforce
- [ ] "No material data available" when no materials

---

## Common Issues & Solutions

### Issue: "Please login and try again"
**Solution:** Make sure you're including the Authorization header with valid token

### Issue: "Only admin can generate reports"
**Solution:** Verify you're using admin token, not supervisor token

### Issue: "Site not found"
**Solution:** Check if the site ID exists in database or use correct MongoDB _id

### Issue: Empty workforce/material data
**Solution:** This is expected if data hasn't been added yet. Add workforce and material data for complete reports

---

## Expected Report Output Structure

A successful report should contain:
```
✓ Basic Site Info (Name, ID, Type, Location)
✓ Client Info (Name, Contact)
✓ Supervisor Info (if assigned)
✓ Project Timeline (Start, End, Duration in days)
✓ Project Scale (in sq.ft)
✓ Workforce Details (if available)
✓ Estimated Labour Cost (formatted with Rs.)
✓ Material Details (if available)
✓ Estimated Material Cost (formatted with Rs.)
✓ Total Estimated Cost (Labour + Material)
✓ Generated At timestamp
```

---

## Performance Testing

For testing with multiple sites:
1. Create 10+ sites with varied data
2. Test report generation time for all sites
3. Verify all data is correctly aggregated
4. Check response size is manageable

---

## Next Steps After Testing

Once testing is complete:
1. Document any bugs found
2. Test integration with frontend
3. Consider adding export functionality (PDF/Excel)
4. Consider adding pagination for large datasets
5. Add logging for audit trail
