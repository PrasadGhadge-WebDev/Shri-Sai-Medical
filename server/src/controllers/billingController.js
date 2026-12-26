import { pool } from '../config/db.js';
import { isValidMobile10, isValidNameNoDigits, isNonNegativeNumber, isPositiveInt } from '../utils/validators.js';

export async function searchBillableMedicines(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    const [medicines] = await pool.query(
      `
      SELECT m.id, m.name, m.generic_name, m.unit_type, m.gst_percent, c.name AS category_name
      FROM medicines m
      JOIN categories c ON c.id = m.category_id
      WHERE m.is_active = 1
        AND (? = '' OR m.name LIKE ? OR m.generic_name LIKE ?)
      ORDER BY m.name ASC
      LIMIT 30
      `,
      [q, `%${q}%`, `%${q}%`]
    );

    if (medicines.length === 0) {
      return res.json([]);
    }

    const medIds = medicines.map((m) => m.id);
    const [batches] = await pool.query(
      `
      SELECT id, medicine_id, batch_no, expiry_date, mrp, selling_rate, current_stock_qty
      FROM medicine_batches
      WHERE medicine_id IN (?)
        AND current_stock_qty > 0
        AND expiry_date >= CURDATE()
      ORDER BY expiry_date ASC
      `,
      [medIds]
    );

    const batchesByMed = new Map();
    for (const b of batches) {
      if (!batchesByMed.has(b.medicine_id)) batchesByMed.set(b.medicine_id, []);
      batchesByMed.get(b.medicine_id).push(b);
    }

    const result = medicines
      .map((m) => ({
        ...m,
        batches: batchesByMed.get(m.id) || [],
      }))
      .filter((m) => m.batches.length > 0);

    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

export async function createSaleInvoice(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const {
      customerName = 'Walk-in Customer',
      customerMobile = '',
      discount = 0,
      paymentMode = 'Cash',
      paidAmount,
      items = [],
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Please add at least one medicine item to the bill.' });
    }

    const trimmedName = (customerName || 'Walk-in Customer').trim();
    if (trimmedName !== 'Walk-in Customer' && !isValidNameNoDigits(trimmedName)) {
      return res.status(400).json({ message: 'Customer name cannot contain digits.' });
    }

    const trimmedMobile = String(customerMobile || '').trim();
    if (trimmedMobile && !isValidMobile10(trimmedMobile)) {
      return res.status(400).json({ message: 'Customer mobile must be exactly 10 numeric digits.' });
    }

    if (paymentMode === 'Credit' && !trimmedMobile) {
      return res.status(400).json({ message: '10-digit customer mobile is required for Credit (Udhaar) bills.' });
    }

    if (!isNonNegativeNumber(discount)) {
      return res.status(400).json({ message: 'Discount cannot be negative.' });
    }

    await connection.beginTransaction();

    // Resolve or create customer if mobile is provided
    let customerId = null;
    if (trimmedMobile) {
      const [existingCust] = await connection.query(
        'SELECT id FROM customers WHERE mobile = ? LIMIT 1',
        [trimmedMobile]
      );
      if (existingCust.length > 0) {
        customerId = existingCust[0].id;
      } else {
        const [insCust] = await connection.query(
          'INSERT INTO customers (name, mobile, credit_balance) VALUES (?, ?, 0.00)',
          [trimmedName || 'Customer', trimmedMobile]
        );
        customerId = insCust.insertId;
      }
    }

    let subtotal = 0;
    let gstTotal = 0;
    const processedItems = [];

    for (const item of items) {
      if (!isPositiveInt(item.qty)) {
        await connection.rollback();
        return res.status(400).json({ message: 'Item quantity must be a positive integer.' });
      }
      if (!isNonNegativeNumber(item.sellingRate)) {
        await connection.rollback();
        return res.status(400).json({ message: 'Selling rate must be non-negative.' });
      }

      const [batchRows] = await connection.query(
        `
        SELECT b.id, b.medicine_id, b.batch_no, b.expiry_date, b.mrp, b.selling_rate, b.current_stock_qty,
               m.name AS medicine_name, m.gst_percent
        FROM medicine_batches b
        JOIN medicines m ON m.id = b.medicine_id
        WHERE b.id = ?
        FOR UPDATE
        `,
        [item.batchId]
      );

      if (batchRows.length === 0) {
        await connection.rollback();
        return res.status(404).json({ message: 'Selected medicine batch not found.' });
      }

      const batch = batchRows[0];
      if (batch.current_stock_qty < item.qty) {
        await connection.rollback();
        return res.status(400).json({
          message: `Insufficient stock for ${batch.medicine_name} (Batch ${batch.batch_no}). Available: ${batch.current_stock_qty}.`,
        });
      }

      const rate = Number(item.sellingRate ?? batch.selling_rate);
      const gstPercent = Number(item.gstPercent ?? batch.gst_percent ?? 12);
      const lineTotal = Number((rate * item.qty).toFixed(2));
      // Inclusive GST extraction for pharmacy MRP/selling rate
      const lineGst = Number(((lineTotal * gstPercent) / (100 + gstPercent)).toFixed(2));
      const lineBase = Number((lineTotal - lineGst).toFixed(2));

      subtotal += lineBase;
      gstTotal += lineGst;

      processedItems.push({
        medicineId: batch.medicine_id,
        batchId: batch.id,
        batchNo: batch.batch_no,
        qty: item.qty,
        mrp: Number(batch.mrp),
        sellingRate: rate,
        gstPercent,
        lineTotal,
      });

      await connection.query(
        'UPDATE medicine_batches SET current_stock_qty = current_stock_qty - ? WHERE id = ?',
        [item.qty, batch.id]
      );
    }

    const grossTotal = Number((subtotal + gstTotal).toFixed(2));
    const discountNum = Number(discount);
    const grandTotal = Math.max(0, Number((grossTotal - discountNum).toFixed(2)));

    let finalPaid = paidAmount !== undefined ? Number(paidAmount) : grandTotal;
    if (paymentMode === 'Credit' && paidAmount === undefined) {
      finalPaid = 0;
    }
    if (!isNonNegativeNumber(finalPaid) || finalPaid > grandTotal) {
      finalPaid = Math.min(Math.max(0, finalPaid), grandTotal);
    }
    const dueAmount = Number((grandTotal - finalPaid).toFixed(2));

    const billNo = `SSM-${Date.now().toString().slice(-8)}`;

    const [insInvoice] = await connection.query(
      `
      INSERT INTO sales_invoices
        (bill_no, customer_id, customer_name, customer_mobile, subtotal, discount, gst_total, grand_total, payment_mode, paid_amount, due_amount, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COMPLETED', ?)
      `,
      [
        billNo,
        customerId,
        trimmedName,
        trimmedMobile || null,
        subtotal.toFixed(2),
        discountNum.toFixed(2),
        gstTotal.toFixed(2),
        grandTotal.toFixed(2),
        paymentMode,
        finalPaid.toFixed(2),
        dueAmount.toFixed(2),
        req.user.id,
      ]
    );

    const invoiceId = insInvoice.insertId;

    for (const pItem of processedItems) {
      await connection.query(
        `
        INSERT INTO sales_items
          (invoice_id, medicine_id, batch_id, batch_no, qty, mrp, selling_rate, gst_percent, line_total)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          invoiceId,
          pItem.medicineId,
          pItem.batchId,
          pItem.batchNo,
          pItem.qty,
          pItem.mrp,
          pItem.sellingRate,
          pItem.gstPercent,
          pItem.lineTotal,
        ]
      );
    }

    if (customerId && dueAmount > 0) {
      await connection.query(
        'UPDATE customers SET credit_balance = credit_balance + ? WHERE id = ?',
        [dueAmount, customerId]
      );
    }

    if (finalPaid > 0) {
      const daybookMode = paymentMode === 'UPI' ? 'UPI' : paymentMode === 'Card' ? 'Bank' : 'Cash';
      await connection.query(
        `
        INSERT INTO daybook_entries
          (entry_date, type, category, description, payment_mode, amount, reference_id, created_by)
        VALUES (CURDATE(), 'INCOME', 'Medicine Sale', ?, ?, ?, ?, ?)
        `,
        [`POS Bill ${billNo} (${trimmedName})`, daybookMode, finalPaid.toFixed(2), billNo, req.user.id]
      );
    }

    await connection.commit();

    const [createdRows] = await pool.query('SELECT * FROM sales_invoices WHERE id = ?', [invoiceId]);
    const [createdItems] = await pool.query(
      `SELECT si.*, m.name AS medicine_name, m.unit_type
       FROM sales_items si
       JOIN medicines m ON m.id = si.medicine_id
       WHERE si.invoice_id = ?`,
      [invoiceId]
    );

    return res.status(201).json({
      invoice: createdRows[0],
      items: createdItems,
    });
  } catch (err) {
    await connection.rollback();
    return next(err);
  } finally {
    connection.release();
  }
}

export async function listSalesInvoices(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    const [rows] = await pool.query(
      `
      SELECT *
      FROM sales_invoices
      WHERE (? = '' OR bill_no LIKE ? OR customer_name LIKE ? OR customer_mobile LIKE ?)
      ORDER BY bill_date DESC
      LIMIT 50
      `,
      [q, `%${q}%`, `%${q}%`, `%${q}%`]
    );
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function getSaleInvoiceById(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM sales_invoices WHERE id = ? LIMIT 1', [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Invoice not found.' });
    }
    const [items] = await pool.query(
      `SELECT si.*, m.name AS medicine_name, m.unit_type
       FROM sales_items si
       JOIN medicines m ON m.id = si.medicine_id
       WHERE si.invoice_id = ?`,
      [req.params.id]
    );
    return res.json({ invoice: rows[0], items });
  } catch (err) {
    return next(err);
  }
}
