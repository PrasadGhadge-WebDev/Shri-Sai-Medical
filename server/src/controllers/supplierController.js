import { pool } from '../config/db.js';
import { isValidMobile10, isValidNameNoDigits, isNonNegativeNumber } from '../utils/validators.js';

export async function listSuppliers(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    const [rows] = await pool.query(
      `SELECT * FROM suppliers
       WHERE (? = '' OR name LIKE ? OR agency_name LIKE ? OR mobile LIKE ?)
       ORDER BY agency_name ASC`,
      [q, `%${q}%`, `%${q}%`, `%${q}%`]
    );
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function createSupplier(req, res, next) {
  try {
    const {
      name,
      agencyName,
      mobile,
      gstNumber = '',
      address = '',
      openingBalance = 0,
    } = req.body;

    if (!isValidNameNoDigits(name)) {
      return res.status(400).json({ message: 'Supplier contact name must be letters only (no digits).' });
    }
    if (!agencyName || !agencyName.trim()) {
      return res.status(400).json({ message: 'Agency / Firm name is required.' });
    }
    if (!isValidMobile10(mobile)) {
      return res.status(400).json({ message: 'Mobile must be a valid 10-digit numeric number.' });
    }
    if (!isNonNegativeNumber(openingBalance)) {
      return res.status(400).json({ message: 'Opening balance must be non-negative.' });
    }

    const bal = Number(openingBalance);
    const [result] = await pool.query(
      `INSERT INTO suppliers (name, agency_name, mobile, gst_number, address, opening_balance, current_balance)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        agencyName.trim(),
        String(mobile).trim(),
        gstNumber.trim() || null,
        address.trim() || null,
        bal,
        bal,
      ]
    );
    const [rows] = await pool.query('SELECT * FROM suppliers WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function updateSupplier(req, res, next) {
  try {
    const { name, agencyName, mobile, gstNumber = '', address = '' } = req.body;
    if (!isValidNameNoDigits(name) || !agencyName?.trim() || !isValidMobile10(mobile)) {
      return res.status(400).json({ message: 'Valid contact name (no digits), agency name, and 10-digit mobile are required.' });
    }
    await pool.query(
      `UPDATE suppliers SET name = ?, agency_name = ?, mobile = ?, gst_number = ?, address = ? WHERE id = ?`,
      [name.trim(), agencyName.trim(), String(mobile).trim(), gstNumber.trim() || null, address.trim() || null, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM suppliers WHERE id = ?', [req.params.id]);
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function getSupplierLedger(req, res, next) {
  try {
    const [supplierRows] = await pool.query('SELECT * FROM suppliers WHERE id = ? LIMIT 1', [
      req.params.id,
    ]);
    if (supplierRows.length === 0) {
      return res.status(404).json({ message: 'Supplier not found.' });
    }
    const [purchases] = await pool.query(
      'SELECT id, invoice_no, purchase_date, grand_total, paid_amount, due_amount, payment_mode FROM purchases WHERE supplier_id = ? ORDER BY purchase_date DESC',
      [req.params.id]
    );
    const [payments] = await pool.query(
      'SELECT * FROM supplier_payments WHERE supplier_id = ? ORDER BY payment_date DESC, id DESC',
      [req.params.id]
    );
    return res.json({ supplier: supplierRows[0], purchases, payments });
  } catch (err) {
    return next(err);
  }
}

export async function recordSupplierPayment(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { paymentDate, amount, paymentMode = 'UPI', referenceNo = '', notes = '' } = req.body;
    const amt = Number(amount);
    if (!paymentDate || !Number.isFinite(amt) || amt <= 0) {
      return res.status(400).json({ message: 'Payment date and a positive amount are required.' });
    }

    await connection.beginTransaction();
    const [supRows] = await connection.query('SELECT id, agency_name, current_balance FROM suppliers WHERE id = ? FOR UPDATE', [
      req.params.id,
    ]);
    if (supRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Supplier not found.' });
    }

    await connection.query(
      `INSERT INTO supplier_payments (supplier_id, payment_date, amount, payment_mode, reference_no, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.params.id, paymentDate, amt.toFixed(2), paymentMode, referenceNo.trim() || null, notes.trim() || null]
    );

    await connection.query(
      'UPDATE suppliers SET current_balance = GREATEST(0, current_balance - ?) WHERE id = ?',
      [amt, req.params.id]
    );

    await connection.query(
      `INSERT INTO daybook_entries (entry_date, type, category, description, payment_mode, amount, reference_id, created_by)
       VALUES (?, 'EXPENSE', 'Supplier Payment', ?, ?, ?, ?, ?)`,
      [
        paymentDate,
        `Payment to ${supRows[0].agency_name}`,
        paymentMode,
        amt.toFixed(2),
        referenceNo.trim() || null,
        req.user.id,
      ]
    );

    await connection.commit();
    return res.status(201).json({ message: 'Supplier payment recorded.' });
  } catch (err) {
    await connection.rollback();
    return next(err);
  } finally {
    connection.release();
  }
}
