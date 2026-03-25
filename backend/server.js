const express = require("express");
const cors = require("cors");
const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

const inventory = [
  { id: 1, name: "Industrial Drill Bits Set", category: "Tools", price: 45.99, stock: 200 },
  { id: 2, name: "Safety Helmets (Pack of 10)", category: "Safety", price: 89.5, stock: 150 },
  { id: 3, name: "Steel Bolts M10 x 50mm", category: "Fasteners", price: 12.0, stock: 5000 },
  { id: 4, name: "Welding Gloves", category: "Safety", price: 22.75, stock: 300 },
  { id: 5, name: "Hydraulic Jack 5-Ton", category: "Tools", price: 139.99, stock: 40 },
  { id: 6, name: "Nylon Cable Ties (100pcs)", category: "Electrical", price: 8.5, stock: 1000 },
  { id: 7, name: "Stainless Steel Pipe 2-inch", category: "Plumbing", price: 34.0, stock: 80 },
  { id: 8, name: "LED Work Light 50W", category: "Electrical", price: 59.99, stock: 120 },
  { id: 9, name: "Angle Grinder 115mm", category: "Tools", price: 74.0, stock: 60 },
  { id: 10, name: "Fire Extinguisher 2kg", category: "Safety", price: 29.0, stock: 75 },
  { id: 11, name: "Hex Key Set (9-piece)", category: "Tools", price: 15.99, stock: 400 },
  { id: 12, name: "PVC Conduit 20mm (5m)", category: "Electrical", price: 6.0, stock: 500 },
  { id: 13, name: "Rubber Gasket 150mm", category: "Plumbing", price: 3.5, stock: 2000 },
  { id: 14, name: "Safety Goggles Anti-Fog", category: "Safety", price: 11.25, stock: 600 },
  { id: 15, name: "Stainless Steel Nuts M8", category: "Fasteners", price: 4.99, stock: 8000 },
];

app.get("/search", (req, res) => {
  const { q, category, minPrice, maxPrice } = req.query;
  const min = minPrice !== undefined ? parseFloat(minPrice) : null;
  const max = maxPrice !== undefined ? parseFloat(maxPrice) : null;

  if (minPrice !== undefined && isNaN(min))
    return res.status(400).json({ error: "minPrice must be a valid number." });
  if (maxPrice !== undefined && isNaN(max))
    return res.status(400).json({ error: "maxPrice must be a valid number." });
  if (min !== null && max !== null && min > max)
    return res.status(400).json({ error: "minPrice cannot be greater than maxPrice." });

  let results = [...inventory];

  if (q && q.trim() !== "") {
    const query = q.trim().toLowerCase();
    results = results.filter((item) => item.name.toLowerCase().includes(query));
  }
  if (category && category.trim() !== "") {
    results = results.filter(
      (item) => item.category.toLowerCase() === category.trim().toLowerCase()
    );
  }
  if (min !== null) results = results.filter((item) => item.price >= min);
  if (max !== null) results = results.filter((item) => item.price <= max);

  res.json({ count: results.length, results });
});

app.get("/categories", (req, res) => {
  const categories = [...new Set(inventory.map((i) => i.category))].sort();
  res.json(categories);
});

app.listen(PORT, () => console.log(`Assignment A backend running on http://localhost:${PORT}`));