import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { sanitizeMaskedPayload } from '../utils/privacy.js';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SCHEMA_PATH = path.resolve(__dirname, '../../db/schema.sql');

export function createInMemoryStore() {
  const users = [];
  const checks = [];
  const reports = [];
  const auditLogs = [];

  return {
    mode: 'memory',
    async init() {},
    async close() {},
    async findUserByEmail(email) {
      return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
    },
    async findUserById(id) {
      return users.find((u) => u.id === id) || null;
    },
    async createUser({ email, passwordHash, isDemo = false }) {
      const existing = await this.findUserByEmail(email);
      if (existing) {
        const err = new Error('DUPLICATE_EMAIL');
        err.code = '23505';
        throw err;
      }
      const user = {
        id: crypto.randomUUID(),
        email: email.toLowerCase(),
        password_hash: passwordHash,
        is_demo: Boolean(isDemo),
        preferred_language: 'en',
        created_at: new Date().toISOString(),
      };
      users.push(user);
      return user;
    },
    async createCheckAndReport({ userId, section, language, optInSave, maskedFields, summary, results, fixPlan, disclaimer }) {
      const check = {
        id: crypto.randomUUID(),
        user_id: userId || null,
        section,
        language,
        opt_in_save: Boolean(optInSave),
        masked_fields: optInSave ? sanitizeMaskedPayload(maskedFields) : {},
        status: 'completed',
        created_at: new Date().toISOString(),
      };
      checks.push(check);

      const report = {
        id: crypto.randomUUID(),
        check_id: check.id,
        user_id: userId || null,
        section,
        summary,
        results,
        fix_plan: fixPlan,
        disclaimer,
        created_at: new Date().toISOString(),
      };
      reports.push(report);
      return { check, report };
    },
    async appendAuditLog({ checkId, userId, action, riskLevel, decision, details = {} }) {
      const row = {
        id: crypto.randomUUID(),
        check_id: checkId || null,
        user_id: userId || null,
        action,
        risk_level: riskLevel,
        decision,
        details: sanitizeMaskedPayload(details),
        created_at: new Date().toISOString(),
      };
      auditLogs.push(row);
      return row;
    },
    async listReportsForUser(userId) {
      return reports
        .filter((r) => r.user_id === userId)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    },
    async getReportById(reportId) {
      return reports.find((r) => r.id === reportId) || null;
    },
  };
}

export function createPostgresStore(connectionString) {
  const isLocal = /localhost|127\.0\.0\.1/i.test(connectionString);
  const pool = new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

  return {
    mode: 'postgres',
    pool,
    async init() {
      const sql = fs.readFileSync(SCHEMA_PATH, 'utf8');
      await pool.query(sql);
    },
    async close() {
      await pool.end();
    },
    async findUserByEmail(email) {
      const res = await pool.query('SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1', [
        email,
      ]);
      return res.rows[0] || null;
    },
    async findUserById(id) {
      const res = await pool.query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
      return res.rows[0] || null;
    },
    async createUser({ email, passwordHash, isDemo = false }) {
      const res = await pool.query(
        `INSERT INTO users (email, password_hash, is_demo)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [email.toLowerCase(), passwordHash, Boolean(isDemo)]
      );
      return res.rows[0];
    },
    async createCheckAndReport({ userId, section, language, optInSave, maskedFields, summary, results, fixPlan, disclaimer }) {
      const safeFields = optInSave ? sanitizeMaskedPayload(maskedFields) : {};
      const checkRes = await pool.query(
        `INSERT INTO checks (user_id, section, language, opt_in_save, masked_fields)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [userId || null, section, language, Boolean(optInSave), JSON.stringify(safeFields)]
      );
      const check = checkRes.rows[0];

      const reportRes = await pool.query(
        `INSERT INTO reports (check_id, user_id, section, summary, results, fix_plan, disclaimer)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          check.id,
          userId || null,
          section,
          JSON.stringify(summary),
          JSON.stringify(results),
          JSON.stringify(fixPlan),
          disclaimer,
        ]
      );
      return { check, report: reportRes.rows[0] };
    },
    async appendAuditLog({ checkId, userId, action, riskLevel, decision, details = {} }) {
      const res = await pool.query(
        `INSERT INTO audit_log (check_id, user_id, action, risk_level, decision, details)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          checkId || null,
          userId || null,
          action,
          riskLevel,
          decision,
          JSON.stringify(sanitizeMaskedPayload(details)),
        ]
      );
      return res.rows[0];
    },
    async listReportsForUser(userId) {
      const res = await pool.query(
        `SELECT * FROM reports WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
        [userId]
      );
      return res.rows;
    },
    async getReportById(reportId) {
      const res = await pool.query('SELECT * FROM reports WHERE id = $1 LIMIT 1', [reportId]);
      return res.rows[0] || null;
    },
  };
}
