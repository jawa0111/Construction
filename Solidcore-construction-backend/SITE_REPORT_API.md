# Site Report Generation API

## Overview
This API endpoint allows **admin users only** to generate comprehensive site reports containing all relevant information about construction sites including supervisor assignments, workforce details, material costs, and project timelines.

## Endpoint

### Generate Site Report
**URL:** `/api/siteRegister/report`  
**Method:** `GET`  
**Authentication:** Required (Admin only)

## Request Headers
```
Authorization: Bearer <admin_jwt_token>
```

## Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| siteId | String | No | The SITE ID or MongoDB _id of a specific site. If not provided, reports for all sites will be generated. |

## Usage Examples

### 1. Generate Report for All Sites
```bash
GET /api/siteRegister/report
```

**Response:**
```json
{
  "success": true,
  "totalSites": 5,
  "reports": [
    {
      "SITE NAME": "Skyline Apartments",
      "SITE ID": "SITE001",
      "SITE TYPE": "Residential",
      "LOCATION": "Colombo 03",
      "CLIENT NAME": "ABC Holdings",
      "CLIENT CONTACT NO": "+94771234567",
      "ASSIGNED SUPERVISOR": {
        "Name": "John Silva",
        "Supervisor ID": "SUP001",
        "Contact": "+94779876543",
        "Email": "john@example.com",
        "Allocated Period": {
          "from": "2024-01-15",
          "to": "2024-12-31"
        }
      },
      "PROJECT SCALE": "15000 sq.ft",
      "PROJECT START DATE": "2024-01-15T00:00:00.000Z",
      "PROJECT END DATE": "2024-12-31T00:00:00.000Z",
      "PROJECT DURATION": "351 days",
      "WORKFORCE DETAILS": {
        "Workforce": [
          {
            "role": "Carpenter",
            "workerAmount": 10,
            "durationWeeks": 20,
            "selected": true
          },
          {
            "role": "Mason",
            "workerAmount": 15,
            "durationWeeks": 25,
            "selected": true
          }
        ],
        "Cost Per Week": 150000,
        "Total Estimated Cost": 3750000
      },
      "ESTIMATED LABOUR COST": "Rs. 3,750,000",
      "MATERIAL DETAILS": {
        "Required Materials": [
          {
            "name": "Cement",
            "unit": "bags",
            "quantity": 500,
            "selected": true
          },
          {
            "name": "Sand",
            "unit": "cubic meters",
            "quantity": 100,
            "selected": true
          }
        ],
        "Additional Materials": [
          {
            "name": "Paint",
            "unit": "liters",
            "quantity": 200,
            "selected": true
          }
        ],
        "Estimated Average Cost": 2500000
      },
      "ESTIMATED MATERIAL COST": "Rs. 2,500,000",
      "TOTAL ESTIMATED PROJECT COST": "Rs. 6,250,000",
      "Generated At": "2025-10-04T10:30:00.000Z"
    }
    // ... more site reports
  ]
}
```

### 2. Generate Report for a Specific Site (by SITE ID)
```bash
GET /api/siteRegister/report?siteId=SITE001
```

**Response:**
```json
{
  "success": true,
  "report": {
    "SITE NAME": "Skyline Apartments",
    "SITE ID": "SITE001",
    "SITE TYPE": "Residential",
    "LOCATION": "Colombo 03",
    "CLIENT NAME": "ABC Holdings",
    "CLIENT CONTACT NO": "+94771234567",
    "ASSIGNED SUPERVISOR": {
      "Name": "John Silva",
      "Supervisor ID": "SUP001",
      "Contact": "+94779876543",
      "Email": "john@example.com",
      "Allocated Period": {
        "from": "2024-01-15",
        "to": "2024-12-31"
      }
    },
    "PROJECT SCALE": "15000 sq.ft",
    "PROJECT START DATE": "2024-01-15T00:00:00.000Z",
    "PROJECT END DATE": "2024-12-31T00:00:00.000Z",
    "PROJECT DURATION": "351 days",
    "WORKFORCE DETAILS": {
      "Workforce": [
        {
          "role": "Carpenter",
          "workerAmount": 10,
          "durationWeeks": 20,
          "selected": true
        }
      ],
      "Cost Per Week": 150000,
      "Total Estimated Cost": 3750000
    },
    "ESTIMATED LABOUR COST": "Rs. 3,750,000",
    "MATERIAL DETAILS": {
      "Required Materials": [
        {
          "name": "Cement",
          "unit": "bags",
          "quantity": 500,
          "selected": true
        }
      ],
      "Additional Materials": [],
      "Estimated Average Cost": 2500000
    },
    "ESTIMATED MATERIAL COST": "Rs. 2,500,000",
    "TOTAL ESTIMATED PROJECT COST": "Rs. 6,250,000",
    "Generated At": "2025-10-04T10:30:00.000Z"
  }
}
```

### 3. Generate Report for a Specific Site (by MongoDB _id)
```bash
GET /api/siteRegister/report?siteId=507f1f77bcf86cd799439011
```

## Report Fields Description

| Field | Description |
|-------|-------------|
| **SITE NAME** | Name of the construction site |
| **SITE ID** | Unique identifier for the site |
| **SITE TYPE** | Type of construction (Residential, Commercial, Industrial) |
| **LOCATION** | Physical location of the site |
| **CLIENT NAME** | Name of the client/owner |
| **CLIENT CONTACT NO** | Contact number of the client |
| **ASSIGNED SUPERVISOR** | Details of the supervisor assigned to the site (or "No supervisor assigned" if none) |
| **PROJECT SCALE** | Size of the project in square feet |
| **PROJECT START DATE** | Project start date |
| **PROJECT END DATE** | Project end date |
| **PROJECT DURATION** | Calculated duration in days between start and end dates |
| **WORKFORCE DETAILS** | Complete workforce information including roles, amounts, and costs |
| **ESTIMATED LABOUR COST** | Total estimated cost for labour/workforce |
| **MATERIAL DETAILS** | Complete material information including required and additional materials |
| **ESTIMATED MATERIAL COST** | Total estimated cost for materials |
| **TOTAL ESTIMATED PROJECT COST** | Sum of labour and material costs |
| **Generated At** | Timestamp when the report was generated |

## Error Responses

### 401 Unauthorized - Not Logged In
```json
{
  "message": "Please login and try again"
}
```

### 403 Forbidden - Non-Admin User
```json
{
  "message": "Only admin can generate reports"
}
```

### 404 Not Found - Site Not Found
```json
{
  "error": "Site not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Failed to generate site report",
  "details": "Error message details"
}
```

## Authentication Flow

1. Admin must login via `/api/admin/login` to get JWT token
2. Include the token in the Authorization header: `Bearer <token>`
3. Call the report endpoint with or without siteId parameter
4. Admin role will be verified automatically by the middleware

## Sample cURL Commands

### Get All Site Reports
```bash
curl -X GET "http://localhost:3000/api/siteRegister/report" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
```

### Get Specific Site Report
```bash
curl -X GET "http://localhost:3000/api/siteRegister/report?siteId=SITE001" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
```

## Notes

- **Admin Only:** Only users with admin role can access this endpoint
- **Flexible Site ID:** Can use either the custom "SITE ID" field or MongoDB's "_id"
- **Optional Data:** If workforce or material data is not available for a site, appropriate messages will be shown
- **Automatic Calculations:** Project duration and total costs are calculated automatically
- **Currency Formatting:** Costs are formatted with thousand separators (Rs. 1,000,000)
- **Multiple Sites:** Without siteId parameter, generates reports for all sites in the system
- **Supervisor Assignment:** Shows supervisor details if assigned, otherwise indicates "No supervisor assigned"

## Integration Tips

1. **Frontend Integration:** Store the admin token after login and include it in all API calls
2. **Error Handling:** Always check for 401/403 errors and redirect to login if needed
3. **Data Validation:** The report shows actual data or appropriate messages when data is missing
4. **Performance:** For large numbers of sites, consider implementing pagination in the future
5. **Export Options:** The JSON response can easily be converted to PDF, Excel, or CSV format in your frontend

## Future Enhancements (Suggestions)

- Add date range filtering
- Add export formats (PDF, Excel)
- Add pagination for all sites report
- Add site status filtering
- Add cost breakdown by category
- Add comparison between estimated and actual costs
