# Site Report with Workforce Pie Chart & Material Bar Chart Data

## What Changed

The site report now includes:
1. **WORKFORCE PIE CHART DATA** - showing the distribution of workers by role (for pie chart)
2. **MATERIAL BAR CHART DATA** - showing material quantities by name (for bar chart)

## Endpoint (Same as Before)

```
GET /api/report?siteId=SITE001
```

**Headers:**
```
Authorization: Bearer <admin_token>
```

## New Fields in Response

### 1. WORKFORCE PIE CHART DATA

This field contains an array of workforce roles with their distribution:

```json
"WORKFORCE PIE CHART DATA": [
  {
    "role": "Carpenter",
    "workerCount": 10,
    "percentage": "28.57",
    "durationWeeks": 20
  },
  {
    "role": "Mason",
    "workerCount": 15,
    "percentage": "42.86",
    "durationWeeks": 25
  }
]
```

### 2. MATERIAL BAR CHART DATA (NEW!)

This field contains an array of materials with their quantities:

```json
"MATERIAL BAR CHART DATA": [
  {
    "materialName": "Cement",
    "quantity": 500,
    "unit": "bags",
    "selected": true
  },
  {
    "materialName": "Sand",
    "quantity": 100,
    "unit": "cubic meters",
    "selected": true
  },
  {
    "materialName": "Bricks",
    "quantity": 10000,
    "unit": "pieces",
    "selected": true
  },
  {
    "materialName": "Paint",
    "quantity": 200,
    "unit": "liters",
    "selected": true
  }
]
```

## Complete Response Example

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
      "Workforce": [...],
      "Cost Per Week": 150000,
      "Total Estimated Cost": 3750000
    },
    "ESTIMATED LABOUR COST": "Rs. 3,750,000",
    "MATERIAL DETAILS": {...},
    "ESTIMATED MATERIAL COST": "Rs. 2,500,000",
    "TOTAL ESTIMATED PROJECT COST": "Rs. 6,250,000",
    "WORKFORCE PIE CHART DATA": [
      {
        "role": "Carpenter",
        "workerCount": 10,
        "percentage": "28.57",
        "durationWeeks": 20
      },
      {
        "role": "Mason",
        "workerCount": 15,
        "percentage": "42.86",
        "durationWeeks": 25
      }
    ],
    "MATERIAL BAR CHART DATA": [
      {
        "materialName": "Cement",
        "quantity": 500,
        "unit": "bags",
        "selected": true
      },
      {
        "materialName": "Sand",
        "quantity": 100,
        "unit": "cubic meters",
        "selected": true
      },
      {
        "materialName": "Bricks",
        "quantity": 10000,
        "unit": "pieces",
        "selected": true
      }
    ],
    "Generated At": "2025-10-04T10:30:00.000Z"
  }
}
```

## How to Use in Frontend

### Example 1: Create Pie Chart with Chart.js (Workforce)

```javascript
// Get the report
fetch('/api/report?siteId=SITE001', {
  headers: { 'Authorization': `Bearer ${token}` }
})
.then(res => res.json())
.then(data => {
  const pieData = data.report["WORKFORCE PIE CHART DATA"];
  
  // Prepare data for Chart.js
  const chartData = {
    labels: pieData.map(item => item.role),
    datasets: [{
      label: 'Worker Distribution',
      data: pieData.map(item => item.workerCount),
      backgroundColor: [
        '#FF6384',
        '#36A2EB',
        '#FFCE56',
        '#4BC0C0',
        '#9966FF'
      ]
    }]
  };
  
  // Create pie chart
  new Chart(ctx, {
    type: 'pie',
    data: chartData
  });
});
```

### Example 2: Create Bar Chart with Chart.js (Materials)

```javascript
// Get the report
fetch('/api/report?siteId=SITE001', {
  headers: { 'Authorization': `Bearer ${token}` }
})
.then(res => res.json())
.then(data => {
  const barData = data.report["MATERIAL BAR CHART DATA"];
  
  // Prepare data for Chart.js
  const chartData = {
    labels: barData.map(item => item.materialName),
    datasets: [{
      label: 'Material Quantity',
      data: barData.map(item => item.quantity),
      backgroundColor: [
        '#FF6384',
        '#36A2EB',
        '#FFCE56',
        '#4BC0C0',
        '#9966FF',
        '#FF9F40'
      ],
      borderColor: [
        '#FF6384',
        '#36A2EB',
        '#FFCE56',
        '#4BC0C0',
        '#9966FF',
        '#FF9F40'
      ],
      borderWidth: 1
    }]
  };
  
  // Create bar chart
  new Chart(ctx, {
    type: 'bar',
    data: chartData,
    options: {
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Quantity'
          }
        },
        x: {
          title: {
            display: true,
            text: 'Material Name'
          }
        }
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: function(context) {
              const item = barData[context.dataIndex];
              return `${item.quantity} ${item.unit}`;
            }
          }
        }
      }
    }
  });
});
```

### Example 3: Create Both Charts in React

```jsx
import { useEffect, useState } from 'react';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

function SiteReportCharts({ siteId, token }) {
  const [workforceData, setWorkforceData] = useState(null);
  const [materialData, setMaterialData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/report?siteId=${siteId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      const report = data.report;
      
      // Prepare Workforce Pie Chart Data
      const pieData = report["WORKFORCE PIE CHART DATA"];
      if (Array.isArray(pieData)) {
        setWorkforceData({
          labels: pieData.map(item => item.role),
          datasets: [{
            label: 'Workers',
            data: pieData.map(item => item.workerCount),
            backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF']
          }]
        });
      }
      
      // Prepare Material Bar Chart Data
      const barData = report["MATERIAL BAR CHART DATA"];
      if (Array.isArray(barData)) {
        setMaterialData({
          labels: barData.map(item => item.materialName),
          datasets: [{
            label: 'Quantity',
            data: barData.map(item => item.quantity),
            backgroundColor: '#36A2EB',
            borderColor: '#2186D1',
            borderWidth: 1
          }]
        });
      }
      
      setLoading(false);
    })
    .catch(error => {
      console.error('Error:', error);
      setLoading(false);
    });
  }, [siteId, token]);

  if (loading) return <div>Loading charts...</div>;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <div>
        <h3>Workforce Distribution</h3>
        {workforceData ? (
          <Pie data={workforceData} />
        ) : (
          <p>No workforce data</p>
        )}
      </div>
      
      <div>
        <h3>Material Quantities</h3>
        {materialData ? (
          <Bar 
            data={materialData}
            options={{
              scales: {
                y: {
                  beginAtZero: true,
                  title: { display: true, text: 'Quantity' }
                }
              }
            }}
          />
        ) : (
          <p>No material data</p>
        )}
      </div>
    </div>
  );
}

export default SiteReportCharts;
```

### Example 4: Using Recharts (React)

```jsx
import { useEffect, useState } from 'react';
import { 
  PieChart, Pie, Cell, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

const COLORS = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'];

function SiteReportCharts({ siteId, token }) {
  const [workforceData, setWorkforceData] = useState([]);
  const [materialData, setMaterialData] = useState([]);

  useEffect(() => {
    fetch(`/api/report?siteId=${siteId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      const report = data.report;
      
      // Transform workforce data
      const pieData = report["WORKFORCE PIE CHART DATA"];
      if (Array.isArray(pieData)) {
        setWorkforceData(pieData.map(item => ({
          name: item.role,
          value: item.workerCount
        })));
      }
      
      // Transform material data
      const barData = report["MATERIAL BAR CHART DATA"];
      if (Array.isArray(barData)) {
        setMaterialData(barData.map(item => ({
          name: item.materialName,
          quantity: item.quantity,
          unit: item.unit
        })));
      }
    });
  }, [siteId, token]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      {/* Workforce Pie Chart */}
      <div>
        <h3>Workforce Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={workforceData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            >
              {workforceData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Material Bar Chart */}
      <div>
        <h3>Material Quantities</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={materialData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip 
              content={({ payload }) => {
                if (payload && payload.length > 0) {
                  const data = payload[0].payload;
                  return (
                    <div style={{ background: 'white', padding: '5px', border: '1px solid #ccc' }}>
                      <p><strong>{data.name}</strong></p>
                      <p>{data.quantity} {data.unit}</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend />
            <Bar dataKey="quantity" fill="#36A2EB" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default SiteReportCharts;
```

### Example 2: Create Pie Chart with Recharts (React)

```jsx
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

function WorkforcePieChart({ siteId, token }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch(`/api/report?siteId=${siteId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(result => {
      const pieData = result.report["WORKFORCE PIE CHART DATA"];
      
      // Transform for Recharts
      const chartData = pieData.map(item => ({
        name: item.role,
        value: item.workerCount,
        percentage: item.percentage
      }));
      
      setData(chartData);
    });
  }, [siteId, token]);

  const COLORS = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'];

  return (
    <PieChart width={400} height={400}>
      <Pie
        data={data}
        dataKey="value"
        nameKey="name"
        cx="50%"
        cy="50%"
        outerRadius={100}
        label={({ name, percentage }) => `${name}: ${percentage}%`}
      >
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
        ))}
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  );
}
```

### Example 3: Display as Table

```jsx
function WorkforceTable({ siteId, token }) {
  const [pieData, setPieData] = useState([]);

  useEffect(() => {
    fetch(`/api/report?siteId=${siteId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      setPieData(data.report["WORKFORCE PIE CHART DATA"]);
    });
  }, [siteId, token]);

  return (
    <table>
      <thead>
        <tr>
          <th>Role</th>
          <th>Worker Count</th>
          <th>Percentage</th>
          <th>Duration (Weeks)</th>
        </tr>
      </thead>
      <tbody>
        {pieData.map((item, index) => (
          <tr key={index}>
            <td>{item.role}</td>
            <td>{item.workerCount}</td>
            <td>{item.percentage}%</td>
            <td>{item.durationWeeks}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

## Field Descriptions

### Workforce Pie Chart Data Fields

| Field | Type | Description |
|-------|------|-------------|
| role | String | The role/type of worker (e.g., "Carpenter", "Mason") |
| workerCount | Number | Number of workers in this role |
| percentage | String | Percentage of total workers (formatted to 2 decimals) |
| durationWeeks | Number | Duration in weeks for this role |

### Material Bar Chart Data Fields

| Field | Type | Description |
|-------|------|-------------|
| materialName | String | Name of the material (e.g., "Cement", "Sand", "Bricks") |
| quantity | Number | Quantity of this material |
| unit | String | Unit of measurement (e.g., "bags", "cubic meters", "pieces") |
| selected | Boolean | Whether this material is selected/active |

## Testing

### Postman Request

```
GET http://localhost:3000/api/report?siteId=SITE001
Authorization: Bearer YOUR_ADMIN_TOKEN
```

### Expected Response

Check that the response includes:
- ✅ All previous report fields
- ✅ New field: `"WORKFORCE PIE CHART DATA"` (array of role objects)
- ✅ New field: `"MATERIAL BAR CHART DATA"` (array of material objects)
- ✅ Workforce percentages add up to 100% (approximately)
- ✅ Material quantities with units

### cURL Command

```bash
curl -X GET "http://localhost:3000/api/report?siteId=SITE001" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

## Notes

- ✅ **No new endpoint** - uses the existing `/api/report` endpoint
- ✅ **Backwards compatible** - just adds two new fields
- ✅ **Same authentication** - admin only
- ✅ **Automatic calculation** - percentages and data formatting done automatically
- ✅ **Handles missing data** - shows appropriate messages if no workforce or material data
- ✅ **All roles included** - shows all workforce roles from the site
- ✅ **All materials included** - combines required and additional materials
- ✅ **Units provided** - material quantities include their units for proper display

## Benefits

1. **Single API call** - get full report + both chart data together
2. **No duplicate data** - chart data is derived from existing workforce and material data
3. **Easy to visualize** - ready-to-use format for any chart library
4. **Percentage included** - workforce percentages calculated automatically
5. **Units included** - material units provided for proper labeling
6. **Consistent** - same data source as the detailed information
7. **Flexible** - use pie chart for workforce, bar chart for materials

## What Changed

Two fields added to the existing report response:
```
"WORKFORCE PIE CHART DATA": [...]
"MATERIAL BAR CHART DATA": [...]
```

Everything else remains the same!
