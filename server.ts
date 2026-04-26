import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // AI Reporting API
  app.get("/api/reports/weekly", (req, res) => {
    // In a real app, this would query a DB
    res.json({
      summary: "Performance is up 15% this week. Top setter: Dani.",
      stats: { leads: 303, bookings: 115, rate: "38%" }
    });
  });

  // WhatsApp Proxy (Conceptual - requires real tokens)
  app.post("/api/whatsapp/send", async (req, res) => {
    const { to, message } = req.body;
    
    if (!process.env.WHATSAPP_API_TOKEN) {
      return res.status(400).json({ 
        error: "WHATSAPP_API_TOKEN not configured. Use the Secrets panel." 
      });
    }

    try {
      // Logic for Meta Business API would go here
      // For now, we return success to simulate the integration flow
      console.log(`Sending WhatsApp to ${to}: ${message}`);
      res.json({ status: "sent_simulated", messageId: "sim_" + Date.now() });
    } catch (error) {
      res.status(500).json({ error: "Failed to send message" });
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
    console.log(`CenteIA Server running on http://localhost:${PORT}`);
  });
}

startServer();
