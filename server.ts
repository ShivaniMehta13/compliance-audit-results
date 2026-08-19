import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import pg from "pg";

dotenv.config();

const { Pool } = pg;

const app = express();
const PORT = 3000;

app.use(express.json());

let pool: pg.Pool | null = null;

function getDbPool(): pg.Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL environment variable is not defined");
    }
    pool = new Pool({
      connectionString,
      ssl: {
        rejectUnauthorized: false,
      },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
  }
  return pool;
}

// Health check endpoint
app.get("/api/health", async (_req, res) => {
  try {
    const db = getDbPool();
    const result = await db.query("SELECT NOW()");
    res.json({ status: "ok", dbTime: result.rows[0].now });
  } catch (error: any) {
    res.status(500).json({ status: "error", message: error?.message || "DB connection failed" });
  }
});

// Summary statistics
app.get("/api/compliance-audit-results/summary", async (_req, res) => {
  try {
    const db = getDbPool();
    const query = `
      SELECT 
        COUNT(*)::int AS total,
        COUNT(*) FILTER (
          WHERE LOWER(compliance_status) LIKE '%violation%' 
             OR LOWER(compliance_status) = 'failed' 
             OR LOWER(compliance_status) = 'non_compliant'
             OR LOWER(compliance_status) = 'non-compliant'
        )::int AS violations,
        COUNT(*) FILTER (
          WHERE LOWER(compliance_status) LIKE '%compliant%' 
             OR LOWER(compliance_status) = 'pass' 
             OR LOWER(compliance_status) = 'passed'
        )::int AS compliant,
        COUNT(*) FILTER (
          WHERE LOWER(verification_status) LIKE '%pending%' 
             OR LOWER(verification_status) = 'review'
             OR LOWER(compliance_status) LIKE '%pending%'
             OR LOWER(compliance_status) = 'review'
        )::int AS pending_verification
      FROM compliance_audit_results
    `;
    const result = await db.query(query);
    const row = result.rows[0] || {};
    res.json({
      total: row.total || 0,
      violations: row.violations || 0,
      compliant: row.compliant || 0,
      pending_verification: row.pending_verification || 0,
    });
  } catch (error: any) {
    console.error("Error fetching summary stats:", error);
    res.status(500).json({ error: "Failed to fetch summary stats", details: error?.message });
  }
});

// Dynamic filter options
app.get("/api/compliance-audit-results/filter-options", async (_req, res) => {
  try {
    const db = getDbPool();
    const [agentsRes, complianceRes, verificationRes, severityRes, routesRes] = await Promise.all([
      db.query("SELECT DISTINCT agent_name FROM compliance_audit_results WHERE agent_name IS NOT NULL AND agent_name != '' ORDER BY agent_name ASC"),
      db.query("SELECT DISTINCT compliance_status FROM compliance_audit_results WHERE compliance_status IS NOT NULL AND compliance_status != '' ORDER BY compliance_status ASC"),
      db.query("SELECT DISTINCT verification_status FROM compliance_audit_results WHERE verification_status IS NOT NULL AND verification_status != '' ORDER BY verification_status ASC"),
      db.query("SELECT DISTINCT severity FROM compliance_audit_results WHERE severity IS NOT NULL AND severity != '' ORDER BY severity ASC"),
      db.query("SELECT DISTINCT route FROM compliance_audit_results WHERE route IS NOT NULL AND route != '' ORDER BY route ASC"),
    ]);

    res.json({
      agent_names: agentsRes.rows.map((r) => r.agent_name),
      compliance_statuses: complianceRes.rows.map((r) => r.compliance_status),
      verification_statuses: verificationRes.rows.map((r) => r.verification_status),
      severities: severityRes.rows.map((r) => r.severity),
      routes: routesRes.rows.map((r) => r.route),
    });
  } catch (error: any) {
    console.error("Error fetching filter options:", error);
    res.status(500).json({ error: "Failed to fetch filter options", details: error?.message });
  }
});

// List compliance audit results with pagination and filtering
app.get("/api/compliance-audit-results", async (req, res) => {
  try {
    const db = getDbPool();

    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string, 10) || 50));
    const offset = (page - 1) * limit;

    const {
      agent_name,
      compliance_status,
      verification_status,
      severity,
      route,
      search,
    } = req.query;

    const conditions: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (agent_name && typeof agent_name === "string" && agent_name.trim() !== "") {
      conditions.push(`agent_name = $${paramIndex++}`);
      params.push(agent_name.trim());
    }

    if (compliance_status && typeof compliance_status === "string" && compliance_status.trim() !== "") {
      conditions.push(`compliance_status = $${paramIndex++}`);
      params.push(compliance_status.trim());
    }

    if (verification_status && typeof verification_status === "string" && verification_status.trim() !== "") {
      conditions.push(`verification_status = $${paramIndex++}`);
      params.push(verification_status.trim());
    }

    if (severity && typeof severity === "string" && severity.trim() !== "") {
      conditions.push(`severity = $${paramIndex++}`);
      params.push(severity.trim());
    }

    if (route && typeof route === "string" && route.trim() !== "") {
      conditions.push(`route = $${paramIndex++}`);
      params.push(route.trim());
    }

    if (search && typeof search === "string" && search.trim() !== "") {
      const searchPattern = `%${search.trim()}%`;
      conditions.push(`(
        action_id ILIKE $${paramIndex} OR
        evidence_id ILIKE $${paramIndex} OR
        agent_name ILIKE $${paramIndex} OR
        action_type ILIKE $${paramIndex} OR
        policy_id ILIKE $${paramIndex} OR
        violation_type ILIKE $${paramIndex} OR
        reason ILIKE $${paramIndex}
      )`);
      params.push(searchPattern);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    // Count total matching records
    const countQuery = `SELECT COUNT(*) AS total FROM compliance_audit_results ${whereClause}`;
    const countResult = await db.query(countQuery, params);
    const total = parseInt(countResult.rows[0]?.total || "0", 10);

    // Fetch data records
    const dataParams = [...params, limit, offset];
    const dataQuery = `
      SELECT 
        id,
        evidence_id,
        action_id,
        agent_name,
        action_type,
        action_timestamp,
        compliance_status,
        verification_status,
        route,
        policy_id,
        policy_version,
        violation_type,
        severity,
        reason,
        decision_supported,
        evidence_integrity,
        verification_reason,
        created_at,
        verified_at
      FROM compliance_audit_results
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `;

    const dataResult = await db.query(dataQuery, dataParams);

    res.json({
      data: dataResult.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error: any) {
    console.error("Error querying compliance audit results:", error);
    res.status(500).json({ error: "Failed to fetch compliance audit results", details: error?.message });
  }
});

// Single row detail endpoint
app.get("/api/compliance-audit-results/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDbPool();

    const query = `
      SELECT *
      FROM compliance_audit_results
      WHERE id = $1
      LIMIT 1
    `;
    const result = await db.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Compliance audit result not found" });
    }

    res.json(result.rows[0]);
  } catch (error: any) {
    console.error("Error fetching single compliance audit result:", error);
    res.status(500).json({ error: "Failed to fetch audit result details", details: error?.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Compliance Audit server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
