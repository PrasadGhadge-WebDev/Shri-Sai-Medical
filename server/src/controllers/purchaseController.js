import { pool } from '../config/db.js';
import { isNonNegativeNumber, isPositiveInt } from '../utils/validators.js';

export async function listPurchases(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    const date = (req.query.date || '').trim();

    const conditions = [];
    const params = [];

    if (q) {
      conditions.push('(p.invoice_no LIKE ? OR s.agency_name LIKE ?)');
      params.push(`%${q}%`, `%${q}%`);
    }
    if (date) {
      conditions.push('p.purchase_date = ?');
      params.push(date);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `
      SELECT p.*, s.agency_name, s.name AS supplier_name
      FROM purchases p
      JOIN suppliers s ON s.id = p.supplier_id
      ${whereClause}
      ORDER BY p.purchase_date DESC, p.id DESC
      LIMIT 100
      `,
      params
    );
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function getPurchaseById(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, s.agency_name, s.name AS supplier_name, s.mobile AS supplier_mobile
       FROM purchases p
       JOIN suppliers s ON s.id = p.supplier_id
       WHERE p.id = ? LIMIT 1`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Purchase invoice not found.' });
    }
    const [items] = await pool.query(
      `SELECT pi.*, m.name AS medicine_name, m.unit_type
       FROM purchase_items pi
       JOIN medicines m ON m.id = pi.medicine_id
       WHERE pi.purchase_id = ?`,
      [req.params.id]
    );
    return res.json({ purchase: rows[0], items });
  } catch (err) {
    return next(err);
  }
}

export async function createPurchase(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const {
      invoiceNo,
      supplierId,
      purchaseDate,
      discount = 0,
      paymentMode = 'Cash',
      paidAmount,
      notes = '',
      items = [],
    } = req.body;

    if (!invoiceNo || !supplierId || !purchaseDate) {
      return res.status(400).json({ message: 'Invoice No, Supplier, and Purchase Date are required.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Please add at least one medicine item to the purchase.' });
    }
    if (!isNonNegativeNumber(discount)) {
      return res.status(400).json({ message: 'Discount cannot be negative.' });
    }

    await connection.beginTransaction();

    let subtotal = 0;
    let gstTotal = 0;
    const processedItems = [];

    for (const item of items) {
      if (!item.medicineId || !item.batchNo || !item.expiryDate || !isPositiveInt(item.qty)) {
        await connection.rollback();
        return res.status(400).json({
          message: 'Each item requires Medicine, Batch No, Expiry Date, and positive Qty.',
        });
      }
      if (
        !isNonNegativeNumber(item.purchaseRate) ||
        !isNonNegativeNumber(item.mrp) ||
        !isNonNegativeNumber(item.sellingRate ?? item.mrp) ||
        !isNonNegativeNumber(item.freeQty ?? 0)
      ) {
        await connection.rollback();
        return res.status(400).json({ message: 'Rates and free qty must be non-negative numbers.' });
      }

      const qty = Number(item.qty);
      const freeQty = Number(item.freeQty || 0);
      const purchaseRate = Number(item.purchaseRate);
      const mrp = Number(item.mrp);
      const sellingRate = Number(item.sellingRate || mrp);
      const gstPercent = Number(item.gstPercent ?? 12);

      const lineBase = Number((purchaseRate * qty).toFixed(2));
      const lineGst = Number(((lineBase * gstPercent) / 100).toFixed(2));
      const lineTotal = Number((lineBase + lineGst).toFixed(2));

      subtotal += lineBase;
      gstTotal += lineGst;

      processedItems.push({
        medicineId: Number(item.medicineId),
        batchNo: item.batchNo.trim(),
        expiryDate: item.expiryDate,
        qty,
        freeQty,
        totalStockAdded: qty + freeQty,
        purchaseRate,
        mrp,
        sellingRate,
        gstPercent,
        lineTotal,
      });
    }

    const discountNum = Number(discount);
    const grandTotal = Math.max(0, Number((subtotal + gstTotal - discountNum).toFixed(2)));

    let finalPaid = paidAmount !== undefined ? Number(paidAmount) : grandTotal;
    if (paymentMode === 'Credit' && paidAmount === undefined) {
      finalPaid = 0;
    }
    if (!isNonNegativeNumber(finalPaid) || finalPaid > grandTotal) {
      finalPaid = Math.min(Math.max(0, finalPaid), grandTotal);
    }
    const dueAmount = Number((grandTotal - finalPaid).toFixed(2));

    const [insPurchase] = await connection.query(
      `
      INSERT INTO purchases
        (invoice_no, supplier_id, purchase_date, subtotal, gst_total, discount, grand_total, payment_mode, paid_amount, due_amount, notes, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        invoiceNo.trim(),
        Number(supplierId),
        purchaseDate,
        subtotal.toFixed(2),
        gstTotal.toFixed(2),
        discountNum.toFixed(2),
        grandTotal.toFixed(2),
        paymentMode,
        finalPaid.toFixed(2),
        dueAmount.toFixed(2),
        notes.trim() || null,
        req.user.id,
      ]
    );

    const purchaseId = insPurchase.insertId;

    for (const pItem of processedItems) {
      await connection.query(
        `
        INSERT INTO purchase_items
          (purchase_id, medicine_id, batch_no, expiry_date, qty, free_qty, purchase_rate, mrp, gst_percent, line_total)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          purchaseId,
          pItem.medicineId,
          pItem.batchNo,
          pItem.expiryDate,
          pItem.qty,
          pItem.freeQty,
          pItem.purchaseRate,
          pItem.mrp,
          pItem.gstPercent,
          pItem.lineTotal,
        ]
      );

      // Upsert into medicine_batches
      await connection.query(
        `
        INSERT INTO medicine_batches
          (medicine_id, batch_no, expiry_date, purchase_rate, mrp, selling_rate, current_stock_qty, supplier_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          expiry_date = VALUES(expiry_date),
          purchase_rate = VALUES(purchase_rate),
          mrp = VALUES(mrp),
          selling_rate = VALUES(selling_rate),
          current_stock_qty = current_stock_qty + VALUES(current_stock_qty),
          supplier_id = VALUES(supplier_id)
        `,
        [
          pItem.medicineId,
          pItem.batchNo,
          pItem.expiryDate,
          pItem.purchaseRate,
          pItem.mrp,
          pItem.sellingRate,
          pItem.totalStockAdded,
          Number(supplierId),
        ]
      );
    }

    if (dueAmount > 0) {
      await connection.query(
        'UPDATE suppliers SET current_balance = current_balance + ? WHERE id = ?',
        [dueAmount, Number(supplierId)]
      );
    }

    if (finalPaid > 0) {
      const daybookMode = paymentMode === 'UPI' ? 'UPI' : paymentMode === 'Bank' ? 'Bank' : 'Cash';
      await connection.query(
        `
        INSERT INTO daybook_entries
          (entry_date, type, category, description, payment_mode, amount, reference_id, created_by)
        VALUES (?, 'EXPENSE', 'Stock Purchase', ?, ?, ?, ?, ?)
        `,
        [purchaseDate, `Purchase Invoice ${invoiceNo.trim()}`, daybookMode, finalPaid.toFixed(2), invoiceNo.trim(), req.user.id]
      );
    }

    await connection.commit();
    return res.status(201).json({ id: purchaseId, message: 'Purchase recorded and stock updated.' });
  } catch (err) {
    await connection.rollback();
    return next(err);
  } finally {
    connection.release();
  }
}
