import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { defaultPortfolioData } from "./src/defaultData";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  const DATA_DIR = path.join(process.cwd(), "data");
  const DATA_FILE = path.join(DATA_DIR, "portfolio.json");

  // Ensure data directory exists
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  // Helper to load portfolio data
  const loadPortfolioData = () => {
    if (fs.existsSync(DATA_FILE)) {
      try {
        const fileContent = fs.readFileSync(DATA_FILE, "utf-8");
        return JSON.parse(fileContent);
      } catch (err) {
        console.error("Error reading portfolio file, using default", err);
      }
    }
    return defaultPortfolioData;
  };

  // API Endpoints
  app.get("/api/portfolio", (req, res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    const data = loadPortfolioData();
    res.json(data);
  });

  app.post("/api/portfolio", (req, res) => {
    try {
      const newData = req.body;
      if (!newData || !newData.profile || !newData.dimensions) {
        return res.status(400).json({ error: "Invalid portfolio data structure" });
      }

      // Check password authorization
      const currentData = loadPortfolioData();
      const storedPassword = currentData.adminPassword || "1234";
      const submittedPassword = req.headers["x-admin-password"] || newData.adminPassword;

      if (submittedPassword !== storedPassword) {
        return res.status(401).json({ error: "รหัสผ่านไม่ถูกต้อง ไม่สามารถบันทึกข้อมูลได้" });
      }

      // Write to file
      fs.writeFileSync(DATA_FILE, JSON.stringify(newData, null, 2), "utf-8");
      res.json({ success: true, message: "บันทึกข้อมูลสำเร็จ" });
    } catch (err: any) {
      console.error("Error saving portfolio data:", err);
      res.status(500).json({ error: err.message || "Failed to save portfolio data" });
    }
  });

  // Serve static/compiled assets or use Vite development server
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
