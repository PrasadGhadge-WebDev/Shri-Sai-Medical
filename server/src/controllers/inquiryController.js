import { pool } from '../config/db.js';
import { isValidMobile10, isValidNameNoDigits } from '../utils/validators.js';

export async function submitPublicInquiry(req, res, next) {
  try {
    const { customerName, mobile, selectedMedicines = '[]', note = '' } = req.body;

    if (!isValidNameNoDigits(customerName)) {
      return res.status(400).json({ message: 'Full name is required and cannot contain digits.' });
    }
    if (!isValidMobile10(mobile)) {
      return res.status(400).json({ message: 'A valid 10-digit mobile number is required.' });
    }

    let parsedMedicines = [];
    try {
      parsedMedicines =
        typeof selectedMedicines === 'string' ? JSON.parse(selectedMedicines) : selectedMedicines;
    } catch {
      return res.status(400).json({ message: 'Medicine selection is invalid.' });
    }

    const imagePath = req.file ? `/uploads/prescriptions/${req.file.filename}` : null;

    if (
      (!Array.isArray(parsedMedicines) || parsedMedicines.length === 0) &&
      !imagePath
    ) {
      return res.status(400).json({
        message: 'Please select at least one medicine or attach a prescription photo.',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO prescription_inquiries
        (customer_name, mobile, selected_medicines_json, note, prescription_image_path, status)
       VALUES (?, ?, ?, ?, ?, 'PENDING')`,
      [
        customerName.trim(),
        String(mobile).trim(),
        JSON.stringify(parsedMedicines),
        note.trim() || null,
        imagePath,
      ]
    );

    return res.status(201).json({
      id: result.insertId,
      message: 'Inquiry received successfully.',
      prescriptionImagePath: imagePath,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listInquiries(req, res, next) {
  try {
    const status = (req.query.status || '').trim();
    const [rows] = await pool.query(
      `SELECT * FROM prescription_inquiries
       WHERE (? = '' OR status = ?)
       ORDER BY created_at DESC
       LIMIT 100`,
      [status, status]
    );
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function updateInquiryStatus(req, res, next) {
  try {
    const { status } = req.body;
    const allowed = ['PENDING', 'READY', 'COMPLETED', 'CANCELLED'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }
    await pool.query('UPDATE prescription_inquiries SET status = ? WHERE id = ?', [
      status,
      req.params.id,
    ]);
    const [rows] = await pool.query('SELECT * FROM prescription_inquiries WHERE id = ?', [
      req.params.id,
    ]);
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
}
