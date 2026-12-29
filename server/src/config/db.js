import mysql from 'mysql2/promise';
import { env } from './env.js';
import fs from 'node:fs';

const ssl = env.db.sslCA
  ? { ca: fs.readFileSync(env.db.sslCA) }
  : env.db.ssl
    ? { rejectUnauthorized: env.db.sslRejectUnauthorized }
    : undefined;

export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  ...(ssl ? { ssl } : {}),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: ['DATE'],
});

export async function checkDatabaseConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    return true;
  } finally {
    connection.release();
  }
}
