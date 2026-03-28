import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRODUCTS_FILE = path.join(__dirname, "products.json");

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper to read products
  const readProducts = () => {
    try {
      const data = fs.readFileSync(PRODUCTS_FILE, "utf-8");
      return JSON.parse(data);
    } catch (err) {
      return [];
    }
  };

  // Helper to write products
  const writeProducts = (products: any) => {
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2));
  };

  // API Routes
  app.get("/api/products", (req, res) => {
    res.json(readProducts());
  });

  app.post("/api/products", (req, res) => {
    const products = readProducts();
    const newProduct = { ...req.body, id: Date.now() };
    products.push(newProduct);
    writeProducts(products);
    res.status(201).json(newProduct);
  });

  app.put("/api/products/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const products = readProducts();
    const index = products.findIndex((p: any) => p.id === id);
    if (index !== -1) {
      products[index] = { ...req.body, id };
      writeProducts(products);
      res.json(products[index]);
    } else {
      res.status(404).send("Product not found");
    }
  });

  app.delete("/api/products/:id", (req, res) => {
    const id = parseInt(req.params.id);
    let products = readProducts();
    products = products.filter((p: any) => p.id !== id);
    writeProducts(products);
    res.status(204).send();
  });

  // Simple Admin Auth (In a real app, use a proper session/JWT)
  app.post("/api/admin/login", (req, res) => {
    const { password } = req.body;
    if (password === "admin123") { // Hardcoded password for demo
      res.json({ success: true, token: "fake-jwt-token" });
    } else {
      res.status(401).json({ success: false, message: "Invalid password" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
