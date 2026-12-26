import { pool } from '../config/db.js';

export async function getDashboardOverview(_req, res, next) {
  try {
    // Today's sales breakdown
    const [salesRows] = await pool.query(`
      SELECT
        COALESCE(SUM(grand_total), 0) AS total_sales,
        COALESCE(SUM(CASE WHEN payment_mode = 'Cash' THEN grand_total ELSE 0 END), 0) AS cash_sales,
        COALESCE(SUM(CASE WHEN payment_mode = 'UPI' THEN grand_total ELSE 0 END), 0) AS upi_sales,
        COALESCE(SUM(CASE WHEN payment_mode = 'Card' THEN grand_total ELSE 0 END), 0) AS card_sales,
        COALESCE(SUM(CASE WHEN payment_mode = 'Credit' THEN grand_total ELSE 0 END), 0) AS credit_sales,
        COUNT(*) AS bill_count
      FROM sales_invoices
      WHERE DATE(bill_date) = CURDATE() AND status = 'COMPLETED'
    `);

    // Today's purchases & manual expenses
    const [purchaseRows] = await pool.query(`
      SELECT COALESCE(SUM(grand_total), 0) AS total_purchases, COUNT(*) AS purchase_count
      FROM purchases
      WHERE purchase_date = CURDATE()
    `);

    const [expenseRows] = await pool.query(`
      SELECT COALESCE(SUM(amount), 0) AS total_expenses
      FROM daybook_entries
      WHERE entry_date = CURDATE() AND type = 'EXPENSE'
    `);

    // Low stock medicines (sum of non-expired batch qty <= min_stock_alert)
    const [lowStockItems] = await pool.query(`
      SELECT
        m.id,
        m.name,
        m.unit_type,
        m.min_stock_alert,
        c.name AS category_name,
        COALESCE(SUM(CASE WHEN b.expiry_date >= CURDATE() THEN b.current_stock_qty ELSE 0 END), 0) AS total_stock
      FROM medicines m
      JOIN categories c ON c.id = m.category_id
      LEFT JOIN medicine_batches b ON b.medicine_id = m.id
      WHERE m.is_active = 1
      GROUP BY m.id
      HAVING total_stock <= m.min_stock_alert
      ORDER BY total_stock ASC
      LIMIT 15
    `);

    // Expiry summary counts (active stock > 0)
    const [expiryCounts] = await pool.query(`
      SELECT
        SUM(CASE WHEN expiry_date < CURDATE() AND current_stock_qty > 0 THEN 1 ELSE 0 END) AS expired_count,
        SUM(CASE WHEN expiry_date >= CURDATE() AND expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) AND current_stock_qty > 0 THEN 1 ELSE 0 END) AS expiring_30,
        SUM(CASE WHEN expiry_date > DATE_ADD(CURDATE(), INTERVAL 30 DAY) AND expiry_date <= DATE_ADD(CURDATE(), INTERVAL 60 DAY) AND current_stock_qty > 0 THEN 1 ELSE 0 END) AS expiring_60,
        SUM(CASE WHEN expiry_date > DATE_ADD(CURDATE(), INTERVAL 60 DAY) AND expiry_date <= DATE_ADD(CURDATE(), INTERVAL 90 DAY) AND current_stock_qty > 0 THEN 1 ELSE 0 END) AS expiring_90
      FROM medicine_batches
    `);

    // Top expiring batches list
    const [expiringBatches] = await pool.query(`
      SELECT
        b.id,
        b.batch_no,
        b.expiry_date,
        b.current_stock_qty,
        b.mrp,
        m.name AS medicine_name,
        DATEDIFF(b.expiry_date, CURDATE()) AS days_left
      FROM medicine_batches b
      JOIN medicines m ON m.id = b.medicine_id
      WHERE b.current_stock_qty > 0 AND b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 90 DAY)
      ORDER BY b.expiry_date ASC
      LIMIT 10
    `);

    // Pending website inquiries
    const [inquiryRows] = await pool.query(`
      SELECT COUNT(*) AS pending_inquiries
      FROM prescription_inquiries
      WHERE status = 'PENDING'
    `);

    return res.json({
      todaySales: salesRows[0],
      todayPurchases: purchaseRows[0],
      todayExpenses: Number(expenseRows[0]?.total_expenses || 0),
      lowStockItems,
      expirySummary: {
        expired: Number(expiryCounts[0]?.expired_count || 0),
        expiring30: Number(expiryCounts[0]?.expiring_30 || 0),
        expiring60: Number(expiryCounts[0]?.expiring_60 || 0),
        expiring90: Number(expiryCounts[0]?.expiring_90 || 0),
      },
      expiringBatches,
      pendingInquiries: Number(inquiryRows[0]?.pending_inquiries || 0),
    });
  } catch (err) {
    return next(err);
  }
}
