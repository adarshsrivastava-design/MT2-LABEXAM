import express from "express";

const app = express();
const PORT = 4000;
const STORE_NAME = "GreenBasket Neighbourhood Grocery Store";

app.use(express.json());

// Initial in-memory store inventory
const items = [
  {
    id: 1,
    name: "Basmati Rice",
    category: "Grains",
    unit: "1 kg",
    price: 120,
    stock: 50,
  },
  {
    id: 2,
    name: "Toor Dal",
    category: "Pulses",
    unit: "1 kg",
    price: 160,
    stock: 5,
  },
  {
    id: 3,
    name: "Butter",
    category: "Dairy",
    unit: "100 g",
    price: 56,
    stock: 30,
  },
];

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

const isPositiveNumber = (value) =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

const isNonNegativeNumber = (value) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

const findItemIndexByParamId = (rawId) => {
  const numericId = Number(rawId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return -1;
  }
  return items.findIndex((item) => item.id === numericId);
};

// Q1. HTML responses
app.get("/", (req, res) => {
  res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${STORE_NAME}</title>
</head>
<body>
  <h1>Welcome to ${STORE_NAME}</h1>
  <p>Fresh grains, pulses, dairy, and everyday essentials right in your neighbourhood.</p>
  <p>Check our <a href="/timings">opening hours</a> or browse <a href="/items">available items (JSON)</a>.</p>
</body>
</html>`);
});

app.get("/timings", (req, res) => {
  res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Store Timings - ${STORE_NAME}</title>
</head>
<body>
  <h1>${STORE_NAME}</h1>
  <h2>Opening Hours</h2>
  <ul>
    <li>Monday - Saturday: 7:00 AM to 9:30 PM</li>
    <li>Sunday: 8:00 AM to 8:00 PM</li>
  </ul>
</body>
</html>`);
});

// Q2. JSON responses
app.get("/items", (req, res) => {
  res.status(200).json(items);
});

// Must be defined before /items/:id so "low-stock" is not treated as an id
app.get("/items/low-stock", (req, res) => {
  const lowStockItems = items.filter((item) => item.stock < 10);
  res.status(200).json(lowStockItems);
});

app.get("/items/:id", (req, res) => {
  const index = findItemIndexByParamId(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Item not found" });
  }
  return res.status(200).json(items[index]);
});

// Q3. Add, update and delete items
app.post("/items", (req, res) => {
  const { id, name, category, unit, price, stock } = req.body ?? {};

  if (
    !Number.isInteger(id) ||
    id <= 0 ||
    !isNonEmptyString(name) ||
    !isNonEmptyString(category) ||
    !isNonEmptyString(unit) ||
    !isPositiveNumber(price) ||
    !isNonNegativeNumber(stock)
  ) {
    return res.status(400).json({
      message:
        "Invalid input: id (positive integer), name, category, unit, price (positive number), and stock (non-negative number) are required",
    });
  }

  const existingItem = items.find((item) => item.id === id);
  if (existingItem) {
    return res
      .status(409)
      .json({ message: `Item with id ${id} already exists` });
  }

  const newItem = {
    id,
    name: name.trim(),
    category: category.trim(),
    unit: unit.trim(),
    price,
    stock,
  };

  items.push(newItem);
  return res.status(201).json({
    message: "Item added successfully",
    item: newItem,
  });
});

app.put("/items/:id", (req, res) => {
  const index = findItemIndexByParamId(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Item not found" });
  }

  const { price, stock } = req.body ?? {};
  const updates = {};

  for (const field of ["name", "category", "unit"]) {
    const value = req.body?.[field];
    if (value !== undefined) {
      if (!isNonEmptyString(value)) {
        return res.status(400).json({
          message: `Invalid input: ${field} must be a non-empty string`,
        });
      }
      updates[field] = value.trim();
    }
  }

  if (price !== undefined) {
    if (!isPositiveNumber(price)) {
      return res.status(400).json({
        message: "Invalid input: price must be a positive number",
      });
    }
    updates.price = price;
  }

  if (stock !== undefined) {
    if (!isNonNegativeNumber(stock)) {
      return res.status(400).json({
        message: "Invalid input: stock must be a non-negative number",
      });
    }
    updates.stock = stock;
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      message: "No valid fields provided for update",
    });
  }

  // Keep original id immutable regardless of request body
  const updatedItem = { ...items[index], ...updates, id: items[index].id };
  items[index] = updatedItem;

  return res.status(200).json({
    message: "Item updated successfully",
    item: updatedItem,
  });
});

app.delete("/items/:id", (req, res) => {
  const index = findItemIndexByParamId(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Item not found" });
  }

  const [deletedItem] = items.splice(index, 1);
  return res.status(200).json({
    message: "Item deleted successfully",
    item: deletedItem,
  });
});

// Q4. Unknown route handler (404)
app.use((req, res) => {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Q4. Error-handling middleware (400 for invalid JSON, 500 for other errors)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }

  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
