# Material Bar Chart - Quick Reference

## API Endpoint (Same as before)
```
GET /api/report?siteId=SITE001
Authorization: Bearer <admin_token>
```

## Material Bar Chart Data in Response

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
  }
]
```

---

## Quick Frontend Examples

### Chart.js - Bar Chart

```javascript
fetch('/api/report?siteId=SITE001', {
  headers: { 'Authorization': `Bearer ${token}` }
})
.then(res => res.json())
.then(data => {
  const materials = data.report["MATERIAL BAR CHART DATA"];
  
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: materials.map(m => m.materialName),
      datasets: [{
        label: 'Material Quantity',
        data: materials.map(m => m.quantity),
        backgroundColor: '#36A2EB'
      }]
    },
    options: {
      scales: {
        y: { 
          beginAtZero: true,
          title: { display: true, text: 'Quantity' }
        }
      }
    }
  });
});
```

### Recharts - Bar Chart (React)

```jsx
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

function MaterialBarChart({ siteId, token }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch(`/api/report?siteId=${siteId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(result => {
      const materials = result.report["MATERIAL BAR CHART DATA"];
      setData(materials.map(m => ({
        name: m.materialName,
        quantity: m.quantity,
        unit: m.unit
      })));
    });
  }, [siteId]);

  return (
    <BarChart width={600} height={300} data={data}>
      <XAxis dataKey="name" />
      <YAxis />
      <Tooltip 
        content={({ payload }) => {
          if (payload && payload[0]) {
            const item = payload[0].payload;
            return `${item.quantity} ${item.unit}`;
          }
          return null;
        }}
      />
      <Legend />
      <Bar dataKey="quantity" fill="#36A2EB" />
    </BarChart>
  );
}
```

---

## What You Get

| Field | Example | Description |
|-------|---------|-------------|
| materialName | "Cement" | Name of the material |
| quantity | 500 | How much of this material |
| unit | "bags" | Unit of measurement |
| selected | true | If material is selected |

---

## Chart Types You Can Create

### 1. Vertical Bar Chart
Shows material quantities as vertical bars.

### 2. Horizontal Bar Chart
Shows material quantities as horizontal bars (better for long names).

### 3. Grouped Bar Chart
Compare required vs additional materials.

### 4. Stacked Bar Chart
Show total materials with breakdown.

---

## Features

✅ **Includes all materials** - Both required and additional materials  
✅ **Quantity + Unit** - Easy to display with proper labels  
✅ **Ready to use** - No data transformation needed  
✅ **Auto-updates** - Fresh data on every API call  
✅ **Same endpoint** - Part of the main report  

---

## Example: Complete Dashboard (Both Charts)

```jsx
import { Pie, Bar } from 'react-chartjs-2';
import { useEffect, useState } from 'react';

function SiteDashboard({ siteId, token }) {
  const [report, setReport] = useState(null);

  useEffect(() => {
    fetch(`/api/report?siteId=${siteId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setReport(data.report));
  }, [siteId]);

  if (!report) return <div>Loading...</div>;

  const workforceData = {
    labels: report["WORKFORCE PIE CHART DATA"].map(w => w.role),
    datasets: [{
      data: report["WORKFORCE PIE CHART DATA"].map(w => w.workerCount),
      backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0']
    }]
  };

  const materialData = {
    labels: report["MATERIAL BAR CHART DATA"].map(m => m.materialName),
    datasets: [{
      label: 'Quantity',
      data: report["MATERIAL BAR CHART DATA"].map(m => m.quantity),
      backgroundColor: '#36A2EB'
    }]
  };

  return (
    <div>
      <h1>{report["SITE NAME"]}</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div>
          <h3>Workforce Distribution</h3>
          <Pie data={workforceData} />
        </div>
        
        <div>
          <h3>Material Quantities</h3>
          <Bar data={materialData} />
        </div>
      </div>
      
      <div>
        <p>Total Cost: {report["TOTAL ESTIMATED PROJECT COST"]}</p>
        <p>Duration: {report["PROJECT DURATION"]}</p>
      </div>
    </div>
  );
}
```

---

## That's it! 🎉

Your backend now provides both:
- 📊 **Workforce Pie Chart Data** (worker distribution by role)
- 📊 **Material Bar Chart Data** (material quantities by name)

All in one API call! Just fetch the report and visualize! 🚀
