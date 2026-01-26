import express from "express";
import { createServer } from "http";
import { registerRoutes } from "./routes";
import { setupVite } from "./vite";
import { db } from "./db";
import { sql } from "drizzle-orm";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

(async () => {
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
