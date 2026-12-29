import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { isValidMobile10, isValidNameNoDigits } from '../utils/validators.js';

export async function getStoreSettings(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM store_settings WHERE id = 1 LIMIT 1');
    return res.json(rows[0] || {});
  } catch (err) {
    return next(err);
  }
}

export async function downloadDatabaseBackup(_req, res, next) {
  const connection = await pool.getConnection();
  try {
    const [tableRows] = await connection.query('SHOW TABLES');
    const tableNames = tableRows.map((row) => Object.values(row)[0]);
    const tables = {};

    for (const tableName of tableNames) {
      const [rows] = await connection.query('SELECT * FROM ??', [tableName]);
      tables[tableName] = rows;
    }

    const backup = {
      database: env.db.database,
      exportedAt: new Date().toISOString(),
      tables,
    };
    const date = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Disposition', `attachment; filename="shri-sai-medical-backup-${date}.json"`);
    return res.json(backup);
  } catch (err) {
    return next(err);
  } finally {
    connection.release();
  }
}

export async function updateStoreSettings(req, res, next) {
  try {
    const { storeName, address, dlNumber, gstin, timings, whatsappNumber, email } = req.body;
    if (!storeName?.trim() || !address?.trim()) {
      return res.status(400).json({ message: 'Store name and address are required.' });
    }
    if (whatsappNumber && !isValidMobile10(whatsappNumber)) {
      return res.status(400).json({ message: 'WhatsApp number must be 10 numeric digits.' });
    }

    await pool.query(
      `INSERT INTO store_settings (id, store_name, address, dl_number, gstin, timings, whatsapp_number, email)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         store_name = VALUES(store_name),
         address = VALUES(address),
         dl_number = VALUES(dl_number),
         gstin = VALUES(gstin),
         timings = VALUES(timings),
         whatsapp_number = VALUES(whatsapp_number),
         email = VALUES(email)`,
      [
        storeName.trim(),
        address.trim(),
        (dlNumber || '').trim(),
        (gstin || '').trim(),
        (timings || '').trim(),
        String(whatsappNumber || '9766875355').trim(),
        (email || '').trim(),
      ]
    );

    const [rows] = await pool.query('SELECT * FROM store_settings WHERE id = 1 LIMIT 1');
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function listStaffUsers(_req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, username, mobile, role, is_active, created_at FROM users ORDER BY created_at DESC'
    );
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function createStaffUser(req, res, next) {
  try {
    const { name, username, mobile, password, role = 'STAFF' } = req.body;
    if (!isValidNameNoDigits(name)) {
      return res.status(400).json({ message: 'Staff name must be letters only (no digits).' });
    }
    if (!username?.trim() || !password || password.length < 6) {
      return res.status(400).json({ message: 'Username and password (min 6 chars) are required.' });
    }
    if (!isValidMobile10(mobile)) {
      return res.status(400).json({ message: 'Mobile must be 10 numeric digits.' });
    }
    if (!['ADMIN', 'STAFF'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role.' });
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO users (name, username, mobile, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [name.trim(), username.trim(), String(mobile).trim(), hash, role]
    );
    const [rows] = await pool.query(
      'SELECT id, name, username, mobile, role, is_active, created_at FROM users WHERE id = ?',
      [result.insertId]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function toggleStaffActive(req, res, next) {
  try {
    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ message: 'You cannot deactivate your own active session.' });
    }
    await pool.query('UPDATE users SET is_active = NOT is_active WHERE id = ?', [req.params.id]);
    const [rows] = await pool.query(
      'SELECT id, name, username, mobile, role, is_active, created_at FROM users WHERE id = ?',
      [req.params.id]
    );
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
}
