import { pool } from '../config/db.js';
import { isValidMobile10, isValidNameNoDigits, isNonNegativeNumber } from '../utils/validators.js';

export async function listCustomers(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    const [rows] = await pool.query(
      `SELECT * FROM customers
       WHERE (? = '' OR name LIKE ? OR mobile LIKE ?)
       ORDER BY credit_balance DESC, name ASC`,
      [q, `%${q}%`, `%${q}%`]
    );
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function createCustomer(req, res, next) {
  try {
    const { name, mobile, address = '', creditBalance = 0 } = req.body;
    if (!isValidNameNoDigits(name)) {
      return res.status(400).json({ message: 'Customer name must be letters only (no digits).' });
    }
    if (!isValidMobile10(mobile)) {
      return res.status(400).json({ message: 'Mobile must be a valid 10-digit numeric number.' });
    }
    if (!isNonNegativeNumber(creditBalance)) {
      return res.status(400).json({ message: 'Credit balance must be non-negative.' });
    }

    const [result] = await pool.query(
      'INSERT INTO customers (name, mobile, address, credit_balance) VALUES (?, ?, ?, ?)',
      [name.trim(), String(mobile).trim(), address.trim() || null, Number(creditBalance)]
    );
    const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function getCustomerHistory(req, res, next) {
  try {
    const [custRows] = await pool.query('SELECT * FROM customers WHERE id = ? LIMIT 1', [
      req.params.id,
    ]);
    if (custRows.length === 0) {
      return res.status(404).json({ message: 'Customer not found.' });
    }
    const [invoices] = await pool.query(
      `SELECT id, bill_no, bill_date, grand_total, paid_amount, due_amount, payment_mode, status
       FROM sales_invoices WHERE customer_id = ? ORDER BY bill_date DESC`,
      [req.params.id]
    );
    const [payments] = await pool.query(
      'SELECT * FROM customer_payments WHERE customer_id = ? ORDER BY payment_date DESC, id DESC',
      [req.params.id]
    );
    return res.json({ customer: custRows[0], invoices, payments });
  } catch (err) {
    return next(err);
  }
}

export async function recordCustomerPayment(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { paymentDate, amount, paymentMode = 'Cash', notes = '' } = req.body;
    const amt = Number(amount);
    if (!paymentDate || !Number.isFinite(amt) || amt <= 0) {
      return res.status(400).json({ message: 'Payment date and a positive amount are required.' });
    }

    await connection.beginTransaction();
    const [custRows] = await connection.query(
      'SELECT id, name, credit_balance FROM customers WHERE id = ? FOR UPDATE',
      [req.params.id]
    );
    if (custRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Customer not found.' });
    }

    await connection.query(
      `INSERT INTO customer_payments (customer_id, payment_date, amount, payment_mode, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.params.id, paymentDate, amt.toFixed(2), paymentMode, notes.trim() || null, req.user.id]
    );

    await connection.query(
      'UPDATE customers SET credit_balance = GREATEST(0, credit_balance - ?) WHERE id = ?',
      [amt, req.params.id]
    );

    await connection.query(
      `INSERT INTO daybook_entries (entry_date, type, category, description, payment_mode, amount, created_by)
       VALUES (?, 'INCOME', 'Credit Recovery', ?, ?, ?, ?)`,
      [paymentDate, `Credit recovery from ${custRows[0].name}`, paymentMode, amt.toFixed(2), req.user.id]
    );

    await connection.commit();
    return res.status(201).json({ message: 'Credit recovery payment recorded.' });
  } catch (err) {
    await connection.rollback();
    return next(err);
  } finally {
    connection.release();
  }
}
