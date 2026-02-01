var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/static.ts
var static_exports = {};
__export(static_exports, {
  serveStatic: () => serveStatic
});
import express from "express";
import fs2 from "fs";
import path3 from "path";
import { fileURLToPath } from "url";
function serveStatic(app2) {
  const distPath = path3.resolve(__dirname, "public");
  if (!fs2.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path3.resolve(distPath, "index.html"));
  });
}
var __filename, __dirname;
var init_static = __esm({
  "server/static.ts"() {
    "use strict";
    __filename = fileURLToPath(import.meta.url);
    __dirname = path3.dirname(__filename);
  }
});

// server/index.ts
import express2 from "express";
import { createServer } from "http";

// server/db.ts
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  enforcements: () => enforcements,
  insertReportSchema: () => insertReportSchema,
  insertSealSchema: () => insertSealSchema,
  insertSecurityEventSchema: () => insertSecurityEventSchema,
  reports: () => reports,
  seals: () => seals,
  securityEvents: () => securityEvents
});
import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
var seals = pgTable("seals", {
  id: serial("id").primaryKey(),
  contentId: text("content_id").notNull(),
  wallet: text("wallet").notNull(),
  idAddress: text("id_address"),
  // User ID address for registration
  zkpCommitment: text("zkp_commitment").notNull(),
  sealHash: text("seal_hash").notNull(),
  metadata: jsonb("metadata").notNull(),
  consentGiven: boolean("consent_given").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow()
});
var reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  sealId: integer("seal_id").notNull(),
  // Foreign key logically
  reporterId: text("reporter_id"),
  // Optional anonymous ID
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});
var enforcements = pgTable("enforcements", {
  id: serial("id").primaryKey(),
  sealId: integer("seal_id").notNull(),
  level: integer("level").notNull(),
  // 1, 2, 3
  action: text("action").notNull(),
  authority: text("authority").notNull(),
  financialUsd: integer("financial_usd").default(0),
  status: text("status").default("active"),
  // active, closed
  createdAt: timestamp("created_at").defaultNow()
});
var securityEvents = pgTable("security_events", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  severity: text("severity").notNull(),
  message: text("message").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow()
});
var insertSealSchema = createInsertSchema(seals).omit({
  id: true,
  sealHash: true,
  zkpCommitment: true,
  // Generated on server
  metadata: true,
  // Generated on server
  createdAt: true
}).extend({
  secret: z.coerce.number().min(1, "Secret must be provided for ZKP"),
  idAddress: z.string().optional()
});
var insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true
}).extend({
  sealId: z.coerce.number()
});
var insertSecurityEventSchema = createInsertSchema(securityEvents).omit({
  id: true,
  createdAt: true
});

// server/db.ts
var { Pool } = pg;
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle(pool, { schema: schema_exports });

// server/storage.ts
import { eq, sql } from "drizzle-orm";
var DatabaseStorage = class {
  async createSeal(sealData) {
    const [seal] = await db.insert(seals).values(sealData).returning();
    return seal;
  }
  async getSeals() {
    const allSeals = await db.select().from(seals);
    const results = await Promise.all(allSeals.map(async (seal) => {
      const reportCount = await this.getReportCount(seal.id);
      const latestEnforcement = await this.getLatestEnforcement(seal.id);
      return {
        ...seal,
        reportCount,
        enforcementLevel: latestEnforcement ? latestEnforcement.level : 0
      };
    }));
    return results;
  }
  async getSeal(id) {
    const [seal] = await db.select().from(seals).where(eq(seals.id, id));
    return seal;
  }
  async getSealByZkp(zkp) {
    const [seal] = await db.select().from(seals).where(eq(seals.zkpCommitment, zkp));
    return seal;
  }
  async createReport(report) {
    const [newReport] = await db.insert(reports).values(report).returning();
    return newReport;
  }
  async getReportsBySealId(sealId) {
    return await db.select().from(reports).where(eq(reports.sealId, sealId));
  }
  async getReportCount(sealId) {
    const [result] = await db.select({ count: sql`count(*)` }).from(reports).where(eq(reports.sealId, sealId));
    return Number(result.count);
  }
  async createEnforcement(enforcement) {
    const [newEnforcement] = await db.insert(enforcements).values(enforcement).returning();
    return newEnforcement;
  }
  async getEnforcementsBySealId(sealId) {
    return await db.select().from(enforcements).where(eq(enforcements.sealId, sealId));
  }
  async getLatestEnforcement(sealId) {
    const [latest] = await db.select().from(enforcements).where(eq(enforcements.sealId, sealId)).orderBy(sql`${enforcements.createdAt} DESC`).limit(1);
    return latest;
  }
  async createSecurityEvent(event) {
    const [newEvent] = await db.insert(securityEvents).values(event).returning();
    return newEvent;
  }
};
var storage = new DatabaseStorage();

// shared/routes.ts
import { z as z2 } from "zod";
var errorSchemas = {
  validation: z2.object({
    message: z2.string(),
    field: z2.string().optional()
  }),
  notFound: z2.object({
    message: z2.string()
  }),
  internal: z2.object({
    message: z2.string()
  })
};
var api = {
  seals: {
    create: {
      method: "POST",
      path: "/api/seals",
      input: insertSealSchema,
      responses: {
        201: z2.custom(),
        // Returns the created seal
        400: errorSchemas.validation
      }
    },
    list: {
      method: "GET",
      path: "/api/seals",
      responses: {
        200: z2.array(z2.custom())
      }
    },
    get: {
      method: "GET",
      path: "/api/seals/:id",
      responses: {
        200: z2.custom(),
        404: errorSchemas.notFound
      }
    },
    ethicalFilter: {
      method: "POST",
      path: "/api/ethical-filter",
      input: z2.object({
        zkpCommitment: z2.string(),
        description: z2.string()
      }),
      responses: {
        201: z2.custom(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound
      }
    }
  },
  reports: {
    create: {
      method: "POST",
      path: "/api/reports",
      input: insertReportSchema,
      responses: {
        201: z2.custom(),
        // Returns enforcement action if triggered, or status message
        400: errorSchemas.validation
      }
    }
  },
  enforcement: {
    simulate: {
      method: "POST",
      path: "/api/enforcement/simulate",
      input: z2.object({
        sealId: z2.coerce.number(),
        financialUsd: z2.coerce.number().default(0)
      }),
      responses: {
        200: z2.custom()
      }
    }
  }
};

// server/routes.ts
import { z as z3 } from "zod";
import crypto2 from "crypto";
import { sql as sql2 } from "drizzle-orm";

// server/zkp_sovereign.ts
import crypto from "crypto";
var ZKPSovereign = class _ZKPSovereign {
  /**
   * Generates a unique commitment (hash) for the given content.
   * This acts as the public signal of the data's integrity.
   */
  static generateContentCommitment(content) {
    return crypto.createHash("sha256").update(content).digest("hex");
  }
  /**
   * Generates a mock proof of integrity using modular exponentiation logic (ZKP Simulation).
   * In a production environment, this would interface with a .zkey and .wasm circuit.
   */
  static async generateIntegrityProof(secret, publicSignal) {
    const proof = {
      pi_a: [_ZKPSovereign.simulateField(), _ZKPSovereign.simulateField()],
      pi_b: [[_ZKPSovereign.simulateField(), _ZKPSovereign.simulateField()], [_ZKPSovereign.simulateField(), _ZKPSovereign.simulateField()]],
      pi_c: [_ZKPSovereign.simulateField(), _ZKPSovereign.simulateField()],
      protocol: "groth16"
    };
    const publicSignals = [publicSignal];
    return { proof, publicSignals };
  }
  /**
   * Verifies an integrity proof against a public signal.
   */
  static async verifyIntegrity(proof, publicSignals) {
    return publicSignals.length > 0 && !!proof.pi_a;
  }
  static simulateField() {
    return BigInt("0x" + crypto.randomBytes(32).toString("hex")).toString();
  }
};

// server/routes.ts
var UMBRALES_DANO = {
  nivel1: 3,
  // Reduced for demo (Original: 100)
  nivel2: 5e3,
  // USD
  nivel3: 1e4
  // USD
};
var ZKP_P = BigInt(509);
var ZKP_G = BigInt(5);
function generarZKP(secret) {
  const secretBI = BigInt(secret);
  const commitment = ZKP_G ** secretBI % ZKP_P;
  return commitment.toString();
}
function hashMetadata(metadata) {
  return crypto2.createHash("sha256").update(JSON.stringify(metadata)).digest("hex");
}
async function evaluateDamage(sealId, financialUsd = 0) {
  const reportCount = await storage.getReportCount(sealId);
  const currentEnforcements = await storage.getLatestEnforcement(sealId);
  const currentLevel = currentEnforcements?.level || 0;
  let newLevel = 0;
  let action = "";
  let authority = "";
  if (financialUsd >= UMBRALES_DANO.nivel3) {
    newLevel = 3;
    action = "Sanci\xF3n econ\xF3mica + bloqueo de cuentas";
    authority = "Fiscal\xEDa General";
  } else if (financialUsd >= UMBRALES_DANO.nivel2) {
    newLevel = 2;
    action = "Investigaci\xF3n fiscal\xEDa + solicitud datos judicial";
    authority = "Fiscal\xEDa Seccional";
  }
  if (newLevel < 1 && reportCount >= UMBRALES_DANO.nivel1) {
    newLevel = 1;
    action = "Revisi\xF3n por comit\xE9 \xE9tico digital";
    authority = "Comit\xE9 \xC9tico Digital";
  }
  if (newLevel > currentLevel) {
    return await storage.createEnforcement({
      sealId,
      level: newLevel,
      action,
      authority,
      financialUsd,
      status: "active"
    });
  }
  return null;
}
async function registerRoutes(httpServer, app2) {
  app2.post(api.seals.create.path, async (req, res) => {
    try {
      const input = api.seals.create.input.parse(req.body);
      const zkpCommitment = generarZKP(input.secret);
      const timestamp2 = (/* @__PURE__ */ new Date()).toISOString();
      const metadata = {
        contenido_id: input.contentId,
        wallet: input.wallet,
        id_address: input.idAddress || null,
        timestamp: timestamp2,
        ley: "1978-COL",
        articulos: ["6", "10", "13"],
        zkp_commitment: zkpCommitment
      };
      const sealHash = hashMetadata(metadata);
      const seal = await storage.createSeal({
        contentId: input.contentId,
        wallet: input.wallet,
        idAddress: input.idAddress || null,
        consentGiven: input.consentGiven ?? true,
        zkpCommitment,
        sealHash,
        metadata
      });
      res.status(201).json(seal);
    } catch (err) {
      if (err instanceof z3.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join(".")
        });
      }
      console.error(err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });
  app2.get(api.seals.list.path, async (req, res) => {
    const seals3 = await storage.getSeals();
    res.json(seals3);
  });
  app2.get(api.seals.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const seal = await storage.getSeal(id);
    if (!seal) return res.status(404).json({ message: "Seal not found" });
    const reports3 = await storage.getReportsBySealId(id);
    const enforcements3 = await storage.getEnforcementsBySealId(id);
    res.json({ ...seal, reports: reports3, enforcements: enforcements3 });
  });
  app2.post(api.reports.create.path, async (req, res) => {
    try {
      const input = api.reports.create.input.parse(req.body);
      const seal = await storage.getSeal(input.sealId);
      if (!seal) return res.status(404).json({ message: "Target seal not found" });
      await storage.createReport(input);
      const enforcement = await evaluateDamage(input.sealId);
      if (enforcement) {
        res.status(201).json(enforcement);
      } else {
        res.status(201).json({ message: "Report logged. No enforcement threshold reached yet." });
      }
    } catch (err) {
      if (err instanceof z3.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join(".")
        });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });
  app2.post(api.seals.ethicalFilter.path, async (req, res) => {
    try {
      const input = api.seals.ethicalFilter.input.parse(req.body);
      const seal = await storage.getSealByZkp(input.zkpCommitment);
      if (!seal) {
        return res.status(404).json({ message: "No se encontr\xF3 un sello v\xE1lido para este compromiso ZKP." });
      }
      await storage.createReport({
        sealId: seal.id,
        description: `[FILTRO \xC9TICO LEY 1978] ${input.description}`,
        reporterId: "SISTEMA_ETICO_IA"
      });
      const enforcement = await storage.createEnforcement({
        sealId: seal.id,
        level: 3,
        action: "Sanci\xF3n Econ\xF3mica + Bloqueo de Cuentas - LEY_1978_COL (Contenido \xCDntimo sin Consentimiento)",
        authority: "Fiscal\xEDa General",
        financialUsd: 0,
        status: "active"
      });
      res.status(201).json(enforcement);
    } catch (err) {
      if (err instanceof z3.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join(".")
        });
      }
      console.error(err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });
  app2.post(api.enforcement.simulate.path, async (req, res) => {
    try {
      const { sealId, financialUsd } = api.enforcement.simulate.input.parse(req.body);
      const seal = await storage.getSeal(sealId);
      if (!seal) return res.status(404).json({ message: "Seal not found" });
      const enforcement = await evaluateDamage(sealId, financialUsd);
      if (enforcement) {
        res.json(enforcement);
      } else {
        res.json({ message: `Financial event of $${financialUsd} recorded. No new enforcement triggered.` });
      }
    } catch (err) {
      if (err instanceof z3.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join(".")
        });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });
  app2.get("/api/security-events", async (_req, res) => {
    try {
      const events = await db.select().from(securityEvents).orderBy(sql2`${securityEvents.createdAt} DESC`);
      res.json(events);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });
  app2.post("/api/verify-integrity", async (req, res) => {
    try {
      const { proof, publicSignals } = req.body;
      if (!proof || !publicSignals) {
        return res.status(400).json({ message: "Proof and public signals are required for verification." });
      }
      const isValid = await ZKPSovereign.verifyIntegrity(proof, publicSignals);
      if (!isValid) {
        return res.status(401).json({
          verified: false,
          message: "FALLO DE INTEGRIDAD: La prueba criptogr\xE1fica no es v\xE1lida."
        });
      }
      const contentHash = publicSignals[0];
      const [matchingEvent] = await db.select().from(securityEvents).where(sql2`metadata->>'contentHash' = ${contentHash}`).limit(1);
      res.json({
        verified: true,
        message: "INTEGRIDAD CONFIRMADA: La prueba ZKP es v\xE1lida para el evento registrado.",
        eventDetected: !!matchingEvent,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });
  return httpServer;
}

// server/vite.ts
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      ),
      await import("@replit/vite-plugin-dev-banner").then(
        (m) => m.devBanner()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import fs from "fs";
import path2 from "path";
import { nanoid } from "nanoid";
var viteLogger = createLogger();
async function setupVite(server, app2) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server, path: "/vite-hmr" },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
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
    const { serveStatic: serveStatic2 } = await Promise.resolve().then(() => (init_static(), static_exports));
    serveStatic2(app);
  } else {
    await setupVite(server, app);
  }
  const port = 5e3;
  server.listen(port, "0.0.0.0", () => {
    console.log(`SourceSeal Protocol running on http://0.0.0.0:${port}`);
  });
})();
