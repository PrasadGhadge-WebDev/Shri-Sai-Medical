import { pool } from '../config/db.js';
import { isNonNegativeNumber } from '../utils/validators.js';

export async function listCategories(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM categories ORDER BY name ASC');
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name, description = '' } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }
    const [result] = await pool.query(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name.trim(), description.trim() || null]
    );
    const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const [meds] = await pool.query('SELECT COUNT(*) AS cnt FROM medicines WHERE category_id = ?', [
      req.params.id,
    ]);
    if (meds[0].cnt > 0) {
      return res.status(400).json({
        message: 'Cannot delete category while medicines are assigned to it.',
      });
    }
    await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    return res.json({ message: 'Category deleted.' });
  } catch (err) {
    return next(err);
  }
}

export async function listMedicines(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    const categoryId = req.query.categoryId ? Number(req.query.categoryId) : 0;

    const [rows] = await pool.query(
      `
      SELECT
        m.*,
        c.name AS category_name,
        COALESCE(SUM(CASE WHEN b.expiry_date >= CURDATE() THEN b.current_stock_qty ELSE 0 END), 0) AS total_active_stock
      FROM medicines m
      JOIN categories c ON c.id = m.category_id
      LEFT JOIN medicine_batches b ON b.medicine_id = m.id
      WHERE (? = '' OR m.name LIKE ? OR m.generic_name LIKE ? OR m.manufacturer LIKE ?)
        AND (? = 0 OR m.category_id = ?)
      GROUP BY m.id
      ORDER BY m.name ASC
      `,
      [q, `%${q}%`, `%${q}%`, `%${q}%`, categoryId, categoryId]
    );
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function createMedicine(req, res, next) {
  try {
    const {
      name,
      genericName = '',
      categoryId,
      manufacturer = '',
      unitType = 'Strip',
      hsnCode = '',
      gstPercent = 12,
      minStockAlert = 10,
    } = req.body;

    if (!name || !name.trim() || !categoryId) {
      return res.status(400).json({ message: 'Medicine name and category are required.' });
    }
    if (!isNonNegativeNumber(gstPercent) || !isNonNegativeNumber(minStockAlert)) {
      return res.status(400).json({ message: 'GST % and Min Stock Alert must be non-negative.' });
    }

    const [result] = await pool.query(
      `
      INSERT INTO medicines
        (name, generic_name, category_id, manufacturer, unit_type, hsn_code, gst_percent, min_stock_alert)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        name.trim(),
        genericName.trim() || null,
        Number(categoryId),
        manufacturer.trim() || null,
        unitType,
        hsnCode.trim() || null,
        Number(gstPercent),
        Number(minStockAlert),
      ]
    );

    const [rows] = await pool.query(
      `SELECT m.*, c.name AS category_name FROM medicines m JOIN categories c ON c.id = m.category_id WHERE m.id = ?`,
      [result.insertId]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function updateMedicine(req, res, next) {
  try {
    const {
      name,
      genericName = '',
      categoryId,
      manufacturer = '',
      unitType = 'Strip',
      hsnCode = '',
      gstPercent = 12,
      minStockAlert = 10,
      isActive = 1,
    } = req.body;

    if (!name || !name.trim() || !categoryId) {
      return res.status(400).json({ message: 'Medicine name and category are required.' });
    }

    await pool.query(
      `
      UPDATE medicines
      SET name = ?, generic_name = ?, category_id = ?, manufacturer = ?, unit_type = ?, hsn_code = ?, gst_percent = ?, min_stock_alert = ?, is_active = ?
      WHERE id = ?
      `,
      [
        name.trim(),
        genericName.trim() || null,
        Number(categoryId),
        manufacturer.trim() || null,
        unitType,
        hsnCode.trim() || null,
        Number(gstPercent),
        Number(minStockAlert),
        isActive ? 1 : 0,
        req.params.id,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function deleteMedicine(req, res, next) {
  try {
    const [sales] = await pool.query('SELECT COUNT(*) AS cnt FROM sales_items WHERE medicine_id = ?', [
      req.params.id,
    ]);
    if (sales[0].cnt > 0) {
      await pool.query('UPDATE medicines SET is_active = 0 WHERE id = ?', [req.params.id]);
      return res.json({ message: 'Medicine has billing history; marked as inactive.' });
    }
    await pool.query('DELETE FROM medicines WHERE id = ?', [req.params.id]);
    return res.json({ message: 'Medicine deleted.' });
  } catch (err) {
    return next(err);
  }
}

export async function listBatches(req, res, next) {
  try {
    const filter = req.query.filter || 'all'; // all | low | expiring_30 | expiring_60 | expiring_90 | expired
    const q = (req.query.q || '').trim();
    const categoryId = req.query.categoryId ? Number(req.query.categoryId) : 0;

    let whereExtra = '';
    if (filter === 'expired') {
      whereExtra = 'AND b.expiry_date < CURDATE() AND b.current_stock_qty > 0';
    } else if (filter === 'expiring_30') {
      whereExtra =
        'AND b.expiry_date >= CURDATE() AND b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) AND b.current_stock_qty > 0';
    } else if (filter === 'expiring_60') {
      whereExtra =
        'AND b.expiry_date >= CURDATE() AND b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 60 DAY) AND b.current_stock_qty > 0';
    } else if (filter === 'expiring_90') {
      whereExtra =
        'AND b.expiry_date >= CURDATE() AND b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 90 DAY) AND b.current_stock_qty > 0';
    } else if (filter === 'low') {
      whereExtra = 'AND b.current_stock_qty <= m.min_stock_alert';
    }

    const [rows] = await pool.query(
      `
      SELECT
        b.*,
        m.name AS medicine_name,
        m.unit_type,
        m.min_stock_alert,
        m.category_id,
        c.name AS category_name,
        s.agency_name AS supplier_name,
        DATEDIFF(b.expiry_date, CURDATE()) AS days_left
      FROM medicine_batches b
      JOIN medicines m ON m.id = b.medicine_id
      JOIN categories c ON c.id = m.category_id
      LEFT JOIN suppliers s ON s.id = b.supplier_id
      WHERE (? = '' OR m.name LIKE ? OR b.batch_no LIKE ?)
        AND (? = 0 OR m.category_id = ?)
        ${whereExtra}
      ORDER BY b.expiry_date ASC
      `,
      [q, `%${q}%`, `%${q}%`, categoryId, categoryId]
    );

    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function adjustBatchStock(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { adjustmentQty, reason } = req.body;
    const adj = Number(adjustmentQty);
    if (!Number.isInteger(adj) || adj === 0) {
      return res.status(400).json({ message: 'Adjustment quantity must be a non-zero integer.' });
    }
    if (!reason || !reason.trim()) {
      return res.status(400).json({ message: 'Audit reason is required for stock adjustment.' });
    }

    await connection.beginTransaction();
    const [rows] = await connection.query(
      'SELECT current_stock_qty FROM medicine_batches WHERE id = ? FOR UPDATE',
      [req.params.id]
    );
    if (rows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Batch not found.' });
    }

    const nextQty = rows[0].current_stock_qty + adj;
    if (nextQty < 0) {
      await connection.rollback();
      return res.status(400).json({ message: 'Resulting stock cannot be negative.' });
    }

    await connection.query('UPDATE medicine_batches SET current_stock_qty = ? WHERE id = ?', [
      nextQty,
      req.params.id,
    ]);

    await connection.query(
      'INSERT INTO stock_adjustments (batch_id, adjustment_qty, reason, adjusted_by) VALUES (?, ?, ?, ?)',
      [req.params.id, adj, reason.trim(), req.user.id]
    );

    await connection.commit();
    return res.json({ message: 'Stock adjusted successfully.', currentStockQty: nextQty });
  } catch (err) {
    await connection.rollback();
    return next(err);
  } finally {
    connection.release();
  }
}
