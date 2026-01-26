import express from "express";
import { createServer } from "http";
import { registerRoutes } from "./routes";
import { setupVite } from "./vite";
import { db, pool } from "./db";
import { sql } from "drizzle-orm";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

async function initDatabase() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS seals (
        id SERIAL PRIMARY KEY,
        content_id TEXT NOT NULL,
        wallet TEXT NOT NULL,
        zkp_commitment TEXT NOT NULL,
        seal_hash TEXT NOT NULL,
        metadata JSONB NOT NULL,
        consent_given BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS reports (
        id SERIAL PRIMARY KEY,
        seal_id INTEGER NOT NULL,
        reporter_id TEXT,
        description TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS enforcements (
        id SERIAL PRIMARY KEY,
        seal_id INTEGER NOT NULL,
        level INTEGER NOT NULL,
        action TEXT NOT NULL,
        authority TEXT NOT NULL,
        financial_usd INTEGER DEFAULT 0,
        status TEXT DEFAULT 'active',
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS security_events (
        id SERIAL PRIMARY KEY,
        type TEXT NOT NULL,
        severity TEXT NOT NULL,
        message TEXT NOT NULL,
        metadata JSONB,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log("Database tables initialized");
  } catch (error) {
    console.error("Database initialization error:", error);
    throw error;
  }
}

(async () => {
  await initDatabase();
  
  const server = createServer(app);
  
  await registerRoutes(server, app);

  if (process.env.NODE_ENV === "production") {
    const { serveStatic } = await import("./static");
    serveStatic(app);
  } else {
    await setupVite(server, app);
  }

  const port = 5000;
  server.listen(port, "0.0.0.0", () => {
    console.log(`SourceSeal Protocol running on http://0.0.0.0:${port}`);
  });
})();
