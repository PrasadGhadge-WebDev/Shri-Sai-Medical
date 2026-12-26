import { pool } from '../config/db.js';

export async function listDaybookEntries(req, res, next) {
  try {
    const fromDate = (req.query.fromDate || '').trim();
    const toDate = (req.query.toDate || '').trim();
    const type = (req.query.type || '').trim();

    const dateConditions = [];
    const dateParams = [];

    if (fromDate) {
      dateConditions.push('entry_date >= ?');
      dateParams.push(fromDate);
    }
    if (toDate) {
      dateConditions.push('entry_date <= ?');
      dateParams.push(toDate);
    }

    const entryConditions = [...dateConditions];
    const entryParams = [...dateParams];

    if (type) {
      entryConditions.push('type = ?');
      entryParams.push(type);
    }

    const entryWhere = entryConditions.length > 0 ? `WHERE ${entryConditions.join(' AND ')}` : '';
    const summaryWhere = dateConditions.length > 0 ? `WHERE ${dateConditions.join(' AND ')}` : '';

    const [entries] = await pool.query(
      `SELECT * FROM daybook_entries
       ${entryWhere}
       ORDER BY entry_date DESC, id DESC
       LIMIT 300`,
      entryParams
    );

    const [summaryRows] = await pool.query(
      `SELECT
        COALESCE(SUM(CASE WHEN type = 'INCOME' THEN amount ELSE 0 END), 0) AS total_income,
        COALESCE(SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END), 0) AS total_expense
       FROM daybook_entries
       ${summaryWhere}`,
      dateParams
    );

    const totalIncome = Number(summaryRows[0]?.total_income || 0);
    const totalExpense = Number(summaryRows[0]?.total_expense || 0);

    return res.json({
      entries,
      summary: {
        totalIncome,
        totalExpense,
        netBalance: Number((totalIncome - totalExpense).toFixed(2)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createManualDaybookEntry(req, res, next) {
  try {
    const { entryDate, type, category, description, paymentMode = 'Cash', amount } = req.body;
    const amt = Number(amount);

    if (!entryDate || !['INCOME', 'EXPENSE'].includes(type) || !category?.trim() || !description?.trim()) {
      return res.status(400).json({ message: 'Date, type, category, and description are required.' });
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      return res.status(400).json({ message: 'Amount must be a positive number.' });
    }

    const [result] = await pool.query(
      `INSERT INTO daybook_entries (entry_date, type, category, description, payment_mode, amount, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [entryDate, type, category.trim(), description.trim(), paymentMode, amt.toFixed(2), req.user.id]
    );

    const [rows] = await pool.query('SELECT * FROM daybook_entries WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    return next(err);
  }
}
