-- Shri Sai Medical - Phase 2 MySQL Database Schema
-- Compatible with MySQL 8.0+

CREATE DATABASE IF NOT EXISTS shri_sai_medical
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE shri_sai_medical;

-- 1. Users (Admin & Staff)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  username VARCHAR(60) NOT NULL UNIQUE,
  mobile VARCHAR(15) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN', 'STAFF') NOT NULL DEFAULT 'STAFF',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Categories
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  description VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Suppliers
CREATE TABLE IF NOT EXISTS suppliers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  agency_name VARCHAR(160) NOT NULL,
  mobile VARCHAR(15) NOT NULL,
  gst_number VARCHAR(20) DEFAULT NULL,
  address VARCHAR(255) DEFAULT NULL,
  opening_balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  current_balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Medicines Master
CREATE TABLE IF NOT EXISTS medicines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  generic_name VARCHAR(160) DEFAULT NULL,
  category_id INT NOT NULL,
  manufacturer VARCHAR(140) DEFAULT NULL,
  unit_type ENUM('Strip', 'Bottle', 'Sachet', 'Box', 'Piece') NOT NULL DEFAULT 'Strip',
  hsn_code VARCHAR(20) DEFAULT NULL,
  gst_percent DECIMAL(5, 2) NOT NULL DEFAULT 12.00,
  min_stock_alert INT NOT NULL DEFAULT 10,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_medicines_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
);

-- 5. Medicine Batches (Batch & Expiry Tracking)
CREATE TABLE IF NOT EXISTS medicine_batches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  medicine_id INT NOT NULL,
  batch_no VARCHAR(60) NOT NULL,
  expiry_date DATE NOT NULL,
  purchase_rate DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  mrp DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  selling_rate DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  current_stock_qty INT NOT NULL DEFAULT 0,
  supplier_id INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_medicine_batch (medicine_id, batch_no),
  INDEX idx_batches_expiry (expiry_date),
  CONSTRAINT fk_batches_medicine
    FOREIGN KEY (medicine_id) REFERENCES medicines(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_batches_supplier
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
    ON UPDATE CASCADE ON DELETE SET NULL
);

-- 6. Purchases
CREATE TABLE IF NOT EXISTS purchases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_no VARCHAR(60) NOT NULL,
  supplier_id INT NOT NULL,
  purchase_date DATE NOT NULL,
  subtotal DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  gst_total DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  discount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  grand_total DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  payment_mode ENUM('Cash', 'UPI', 'Bank', 'Credit') NOT NULL DEFAULT 'Cash',
  paid_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  due_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  notes VARCHAR(255) DEFAULT NULL,
  created_by INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_purchases_supplier
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_purchases_user
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL
);

-- 7. Purchase Line Items
CREATE TABLE IF NOT EXISTS purchase_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  purchase_id INT NOT NULL,
  medicine_id INT NOT NULL,
  batch_no VARCHAR(60) NOT NULL,
  expiry_date DATE NOT NULL,
  qty INT NOT NULL,
  free_qty INT NOT NULL DEFAULT 0,
  purchase_rate DECIMAL(10, 2) NOT NULL,
  mrp DECIMAL(10, 2) NOT NULL,
  gst_percent DECIMAL(5, 2) NOT NULL DEFAULT 12.00,
  line_total DECIMAL(12, 2) NOT NULL,
  CONSTRAINT fk_purchase_items_purchase
    FOREIGN KEY (purchase_id) REFERENCES purchases(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_purchase_items_medicine
    FOREIGN KEY (medicine_id) REFERENCES medicines(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
);

-- 8. Customers
CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  mobile VARCHAR(15) NOT NULL UNIQUE,
  address VARCHAR(255) DEFAULT NULL,
  credit_balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Sales Invoices (POS Billing)
CREATE TABLE IF NOT EXISTS sales_invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bill_no VARCHAR(50) NOT NULL UNIQUE,
  customer_id INT DEFAULT NULL,
  customer_name VARCHAR(120) NOT NULL DEFAULT 'Walk-in Customer',
  customer_mobile VARCHAR(15) DEFAULT NULL,
  bill_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  subtotal DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  discount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  gst_total DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  grand_total DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  payment_mode ENUM('Cash', 'UPI', 'Card', 'Credit') NOT NULL DEFAULT 'Cash',
  paid_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  due_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  status ENUM('COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'COMPLETED',
  created_by INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sales_customer
    FOREIGN KEY (customer_id) REFERENCES customers(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_sales_user
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL
);

-- 10. Sales Line Items
CREATE TABLE IF NOT EXISTS sales_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL,
  medicine_id INT NOT NULL,
  batch_id INT NOT NULL,
  batch_no VARCHAR(60) NOT NULL,
  qty INT NOT NULL,
  mrp DECIMAL(10, 2) NOT NULL,
  selling_rate DECIMAL(10, 2) NOT NULL,
  gst_percent DECIMAL(5, 2) NOT NULL DEFAULT 12.00,
  line_total DECIMAL(12, 2) NOT NULL,
  CONSTRAINT fk_sales_items_invoice
    FOREIGN KEY (invoice_id) REFERENCES sales_invoices(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_sales_items_medicine
    FOREIGN KEY (medicine_id) REFERENCES medicines(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_sales_items_batch
    FOREIGN KEY (batch_id) REFERENCES medicine_batches(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
);

-- 11. Supplier Payments
CREATE TABLE IF NOT EXISTS supplier_payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  supplier_id INT NOT NULL,
  payment_date DATE NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  payment_mode ENUM('Cash', 'UPI', 'Bank') NOT NULL DEFAULT 'UPI',
  reference_no VARCHAR(80) DEFAULT NULL,
  notes VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_supplier_payments_supplier
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
    ON UPDATE CASCADE ON DELETE CASCADE
);

-- 12. Daybook Entries (Unified Cash/UPI/Bank Ledger)
CREATE TABLE IF NOT EXISTS daybook_entries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  entry_date DATE NOT NULL,
  type ENUM('INCOME', 'EXPENSE') NOT NULL,
  category VARCHAR(80) NOT NULL,
  description VARCHAR(255) NOT NULL,
  payment_mode ENUM('Cash', 'UPI', 'Bank') NOT NULL DEFAULT 'Cash',
  amount DECIMAL(12, 2) NOT NULL,
  reference_id VARCHAR(60) DEFAULT NULL,
  created_by INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_daybook_date (entry_date),
  CONSTRAINT fk_daybook_user
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL
);

-- 13. Prescription Inquiries (from Public Website)
CREATE TABLE IF NOT EXISTS prescription_inquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(120) NOT NULL,
  mobile VARCHAR(15) NOT NULL,
  selected_medicines_json JSON DEFAULT NULL,
  note VARCHAR(500) DEFAULT NULL,
  prescription_image_path VARCHAR(255) DEFAULT NULL,
  status ENUM('PENDING', 'READY', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 14. Customer Credit Recovery Payments
CREATE TABLE IF NOT EXISTS customer_payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  payment_date DATE NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  payment_mode ENUM('Cash', 'UPI', 'Bank') NOT NULL DEFAULT 'Cash',
  notes VARCHAR(255) DEFAULT NULL,
  created_by INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_customer_payments_customer
    FOREIGN KEY (customer_id) REFERENCES customers(id)
    ON UPDATE CASCADE ON DELETE CASCADE
);

-- 15. Stock Adjustments Audit Log
CREATE TABLE IF NOT EXISTS stock_adjustments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  batch_id INT NOT NULL,
  adjustment_qty INT NOT NULL,
  reason VARCHAR(255) NOT NULL,
  adjusted_by INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_stock_adj_batch
    FOREIGN KEY (batch_id) REFERENCES medicine_batches(id)
    ON UPDATE CASCADE ON DELETE CASCADE
);

-- 16. Store Settings
CREATE TABLE IF NOT EXISTS store_settings (
  id INT PRIMARY KEY DEFAULT 1,
  store_name VARCHAR(140) NOT NULL DEFAULT 'Shri Sai Medical',
  address VARCHAR(255) NOT NULL DEFAULT 'Shop 2, Kasba, near Hero Showroom, Kasaba, Baramati, Maharashtra 413102',
  dl_number VARCHAR(80) NOT NULL DEFAULT 'MH-PUN-20-123456',
  gstin VARCHAR(30) NOT NULL DEFAULT '27ABCDE1234F1Z5',
  timings VARCHAR(100) NOT NULL DEFAULT 'Mon-Sun: 8:00 AM - 10:30 PM',
  whatsapp_number VARCHAR(15) NOT NULL DEFAULT '9766875355',
  email VARCHAR(120) NOT NULL DEFAULT 'prasadghadge2212@gmail.com',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
