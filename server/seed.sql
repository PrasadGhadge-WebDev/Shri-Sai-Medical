-- Shri Sai Medical - Phase 2 Seed Data
USE shri_sai_medical;

-- Default Store Settings
INSERT INTO store_settings (id, store_name, address, dl_number, gstin, timings, whatsapp_number, email)
VALUES (
  1,
  'Shri Sai Medical',
  'Shop 2, Kasba, near Hero Showroom, Kasaba, Baramati, Maharashtra 413102',
  'MH-PUN-20-123456',
  '27ABCDE1234F1Z5',
  'Mon-Sun: 8:00 AM - 10:30 PM',
  '9766875355',
  'prasadghadge2212@gmail.com'
)
ON DUPLICATE KEY UPDATE store_name = VALUES(store_name);

-- Default Users (Admin: admin / Admin@123, Staff: staff / Staff@123)
INSERT INTO users (name, username, mobile, password_hash, role, is_active) VALUES
('Prasad Ghadge', 'admin', '9766875355', '$2a$10$PLdYA1mEI8pbgzfkxkX5d.NUswBT4vuKzKV2CZ9r781rV7qop4R2K', 'ADMIN', 1),
('Rohan Shinde', 'staff', '9822112233', '$2a$10$CI504pIqF8vPoJvuKw12v.m6/1sQTzL.BXTNcVYDIveOqSl/RE5TS', 'STAFF', 1)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Categories
INSERT INTO categories (name, description) VALUES
('Prescription & OTC Medicines', 'Fever, cold, pain relief, antibiotics, and chronic care'),
('Digestion & Acidity Care', 'Antacids, Gas-O-Fast, ENO, digestive syrups & tablets'),
('Energy & Rehydration', 'Enerzal, Electral ORS, Glucon-D, multivitamin supplements'),
('First Aid & Surgical Supplies', 'Bandages, antiseptics, ointments, cotton, thermometers'),
('Personal & Skin Care', 'Medicated skincare, creams, sanitizers, sunscreens'),
('Baby Care & Nutrition', 'Baby wipes, diaper rash cream, gripe water, infant nutrition')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- Baramati & Pune Region Suppliers
INSERT INTO suppliers (name, agency_name, mobile, gst_number, address, opening_balance, current_balance) VALUES
('Suresh Kulkarni', 'Mahalaxmi Pharma Distributors', '9823011223', '27AABCM1234K1Z2', 'Station Road, Baramati, Maharashtra 413102', 0.00, 4500.00),
('Rajesh Jagtap', 'Baramati Medical Agencies', '9850445566', '27AABCB5678L1Z9', 'Bhigwan Road, Baramati, Maharashtra 413102', 0.00, 0.00),
('Mahesh Deshpande', 'Sahyadri Healthcare Wholesale', '9765123456', '27AABCS9012M1Z4', 'Market Yard, Pune, Maharashtra 411037', 0.00, 2150.00);

-- Running Medicines Master
INSERT INTO medicines (name, generic_name, category_id, manufacturer, unit_type, hsn_code, gst_percent, min_stock_alert, is_active) VALUES
('Dolo 650 (Paracetamol)', 'Paracetamol 650mg', 1, 'Micro Labs', 'Strip', '3004', 12.00, 15, 1),
('Crocin Advance', 'Paracetamol 500mg', 1, 'Haleon', 'Strip', '3004', 12.00, 10, 1),
('Cetirizine 10mg', 'Cetirizine Hydrochloride', 1, 'Cipla', 'Strip', '3004', 12.00, 10, 1),
('Gas-O-Fast (Jeera / Lemon)', 'Svarjiksara & Nimbukamlam', 2, 'Mankind Pharma', 'Sachet', '3004', 12.00, 20, 1),
('ENO Fruit Salt (Lemon)', 'Sodium Bicarbonate', 2, 'Haleon', 'Sachet', '3004', 12.00, 20, 1),
('Pan-D Capsule', 'Pantoprazole + Domperidone', 2, 'Alkem Labs', 'Strip', '3004', 12.00, 12, 1),
('Enerzal Powder (Orange)', 'Electrolytes + Energy', 3, 'FDC Limited', 'Sachet', '2106', 18.00, 15, 1),
('Electral ORS Powder', 'Oral Rehydration Salts IP', 3, 'FDC Limited', 'Sachet', '3004', 12.00, 25, 1),
('Dettol Antiseptic Liquid', 'Chloroxylenol', 4, 'Reckitt', 'Bottle', '3004', 12.00, 8, 1),
('Band-Aid Washproof Strips', 'Medicated Dressing', 4, 'Johnson & Johnson', 'Box', '3005', 12.00, 5, 1),
('Betadine Ointment 20g', 'Povidone-Iodine', 4, 'Win-Medicare', 'Piece', '3004', 12.00, 8, 1),
('Gripe Water (Woodwards)', 'Dill Oil + Sarjikakshara', 6, 'TTK Healthcare', 'Bottle', '3004', 12.00, 6, 1);

-- Medicine Batches (including active, 30/60/90-day expiring, low-stock, and 1 expired batch for testing)
INSERT INTO medicine_batches (medicine_id, batch_no, expiry_date, purchase_rate, mrp, selling_rate, current_stock_qty, supplier_id) VALUES
(1, 'DL2401', DATE_ADD(CURDATE(), INTERVAL 365 DAY), 22.00, 33.75, 32.00, 48, 1),
(1, 'DL2310', DATE_ADD(CURDATE(), INTERVAL 20 DAY), 21.50, 33.75, 30.00, 10, 1),
(2, 'CR2405', DATE_ADD(CURDATE(), INTERVAL 280 DAY), 14.00, 20.50, 20.00, 35, 2),
(3, 'CT2402', DATE_ADD(CURDATE(), INTERVAL 48 DAY), 12.00, 19.00, 18.00, 6, 2),
(4, 'GF2409', DATE_ADD(CURDATE(), INTERVAL 210 DAY), 6.50, 10.00, 10.00, 80, 1),
(5, 'EN2411', DATE_ADD(CURDATE(), INTERVAL 180 DAY), 6.20, 9.50, 9.00, 60, 1),
(6, 'PD2403', DATE_ADD(CURDATE(), INTERVAL 75 DAY), 130.00, 199.00, 185.00, 18, 3),
(7, 'EZ2404', DATE_ADD(CURDATE(), INTERVAL 160 DAY), 24.00, 35.00, 34.00, 30, 2),
(8, 'EL2408', DATE_ADD(CURDATE(), INTERVAL 300 DAY), 14.50, 22.00, 21.00, 55, 2),
(9, 'DT2401', DATE_ADD(CURDATE(), INTERVAL 400 DAY), 95.00, 130.00, 125.00, 14, 3),
(10, 'BA2301', DATE_SUB(CURDATE(), INTERVAL 12 DAY), 18.00, 25.00, 25.00, 4, 3),
(11, 'BT2406', DATE_ADD(CURDATE(), INTERVAL 25 DAY), 82.00, 118.00, 115.00, 5, 1),
(12, 'GW2407', DATE_ADD(CURDATE(), INTERVAL 240 DAY), 48.00, 68.00, 65.00, 12, 2);

-- Sample Customers
INSERT INTO customers (name, mobile, address, credit_balance) VALUES
('Rahul Deshmukh', '9822334455', 'Kasba, Baramati', 0.00),
('Sunita Mane', '9766112233', 'Near Hero Showroom, Baramati', 350.00),
('Vikram Bhosale', '9890556677', 'Tandulwadi, Baramati', 0.00);

-- Sample Website Inquiries
INSERT INTO prescription_inquiries (customer_name, mobile, selected_medicines_json, note, status) VALUES
('Snehal Kulkarni', '9823456789', '[{"name":"Dolo 650 (Paracetamol)","category":"Prescription & OTC Medicines"},{"name":"Electral ORS Powder","category":"Energy & Rehydration"}]', '2 strips Dolo and 3 Electral packs', 'PENDING'),
('Amol Pawar', '9850123456', '[{"name":"Gas-O-Fast (Jeera / Lemon)","category":"Digestion & Acidity Care"},{"name":"Pan-D Capsule","category":"Digestion & Acidity Care"}]', 'Will pick up at 7 PM', 'READY');

-- Sample Purchases (for Today & Yesterday)
INSERT INTO purchases (invoice_no, supplier_id, purchase_date, subtotal, gst_total, discount, grand_total, payment_mode, paid_amount, due_amount, notes, created_by) VALUES
('MPD-2026-101', 1, CURDATE(), 1250.00, 150.00, 0.00, 1400.00, 'UPI', 1400.00, 0.00, 'Weekly restock', 1),
('BMA-2026-084', 2, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 850.00, 102.00, 22.00, 930.00, 'Cash', 930.00, 0.00, 'ORS & First Aid', 1);

INSERT INTO purchase_items (purchase_id, medicine_id, batch_no, expiry_date, qty, free_qty, purchase_rate, mrp, gst_percent, line_total) VALUES
(1, 1, 'DL2401', DATE_ADD(CURDATE(), INTERVAL 365 DAY), 50, 5, 22.00, 33.75, 12.00, 1232.00),
(2, 8, 'EL2408', DATE_ADD(CURDATE(), INTERVAL 300 DAY), 50, 0, 14.50, 22.00, 12.00, 812.00);

-- Sample Sales Invoices (Today's POS Demo Data)
INSERT INTO sales_invoices (bill_no, customer_id, customer_name, customer_mobile, bill_date, subtotal, discount, gst_total, grand_total, payment_mode, paid_amount, due_amount, status, created_by) VALUES
('SSM-100101', 1, 'Rahul Deshmukh', '9822334455', NOW(), 96.43, 0.00, 11.57, 108.00, 'UPI', 108.00, 0.00, 'COMPLETED', 1),
('SSM-100102', 2, 'Sunita Mane', '9766112233', NOW(), 312.50, 0.00, 37.50, 350.00, 'Credit', 0.00, 350.00, 'COMPLETED', 2),
('SSM-100103', NULL, 'Walk-in Customer', NULL, NOW(), 71.43, 0.00, 8.57, 80.00, 'Cash', 80.00, 0.00, 'COMPLETED', 2);

INSERT INTO sales_items (invoice_id, medicine_id, batch_id, batch_no, qty, mrp, selling_rate, gst_percent, line_total) VALUES
(1, 1, 1, 'DL2401', 2, 33.75, 32.00, 12.00, 64.00),
(1, 8, 9, 'EL2408', 2, 22.00, 22.00, 12.00, 44.00),
(2, 6, 7, 'PD2403', 1, 199.00, 185.00, 12.00, 185.00),
(2, 12, 13, 'GW2407', 2, 68.00, 65.00, 12.00, 130.00),
(3, 2, 3, 'CR2405', 4, 20.50, 20.00, 12.00, 80.00);

-- Sample Daybook Entries (Matching Sales, Purchases & Shop Expenses)
INSERT INTO daybook_entries (entry_date, type, category, description, payment_mode, amount, reference_id, created_by) VALUES
(CURDATE(), 'INCOME', 'Medicine Sale', 'POS Bill SSM-100101 (Rahul Deshmukh)', 'UPI', 108.00, 'SSM-100101', 1),
(CURDATE(), 'INCOME', 'Medicine Sale', 'POS Bill SSM-100103 (Walk-in Customer)', 'Cash', 80.00, 'SSM-100103', 2),
(CURDATE(), 'EXPENSE', 'Stock Purchase', 'Purchase Invoice MPD-2026-101', 'UPI', 1400.00, 'MPD-2026-101', 1),
(CURDATE(), 'EXPENSE', 'Shop Expense', 'Daily shop cleaning & utilities', 'Cash', 150.00, NULL, 1);
