import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { uploadPrescription } from '../middleware/upload.js';
import { login, getMe, changePassword } from '../controllers/authController.js';
import { getDashboardOverview } from '../controllers/dashboardController.js';
import {
  searchBillableMedicines,
  createSaleInvoice,
  listSalesInvoices,
  getSaleInvoiceById,
} from '../controllers/billingController.js';
import {
  listPurchases,
  getPurchaseById,
  createPurchase,
} from '../controllers/purchaseController.js';
import {
  listCategories,
  createCategory,
  deleteCategory,
  listMedicines,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  listBatches,
  adjustBatchStock,
} from '../controllers/stockController.js';
import {
  listSuppliers,
  createSupplier,
  updateSupplier,
  getSupplierLedger,
  recordSupplierPayment,
} from '../controllers/supplierController.js';
import {
  listCustomers,
  createCustomer,
  getCustomerHistory,
  recordCustomerPayment,
} from '../controllers/customerController.js';
import {
  submitPublicInquiry,
  listInquiries,
  updateInquiryStatus,
} from '../controllers/inquiryController.js';
import {
  listDaybookEntries,
  createManualDaybookEntry,
} from '../controllers/daybookController.js';
import {
  getStoreSettings,
  downloadDatabaseBackup,
  updateStoreSettings,
  listStaffUsers,
  createStaffUser,
  toggleStaffActive,
} from '../controllers/settingsController.js';

const router = Router();

// Health & Public Routes
router.get('/health', (_req, res) => res.json({ status: 'ok', service: 'Shri Sai Medical API' }));
router.post('/public/inquiries', uploadPrescription.single('prescriptionPhoto'), submitPublicInquiry);

// Auth Routes
router.post('/auth/login', login);
router.get('/auth/me', authenticateToken, getMe);
router.post('/auth/change-password', authenticateToken, changePassword);

// Protected Portal Routes
router.use(authenticateToken);

// Dashboard
router.get('/dashboard/overview', getDashboardOverview);

// POS Billing
router.get('/billing/medicines', searchBillableMedicines);
router.get('/billing/invoices', listSalesInvoices);
router.get('/billing/invoices/:id', getSaleInvoiceById);
router.post('/billing/invoices', createSaleInvoice);

// Purchases
router.get('/purchases', listPurchases);
router.get('/purchases/:id', getPurchaseById);
router.post('/purchases', createPurchase);

// Stock, Categories & Medicines
router.get('/stock/categories', listCategories);
router.post('/stock/categories', createCategory);
router.delete('/stock/categories/:id', deleteCategory);
router.get('/stock/medicines', listMedicines);
router.post('/stock/medicines', createMedicine);
router.put('/stock/medicines/:id', updateMedicine);
router.delete('/stock/medicines/:id', deleteMedicine);
router.get('/stock/batches', listBatches);
router.post('/stock/batches/:id/adjust', adjustBatchStock);

// Suppliers
router.get('/suppliers', listSuppliers);
router.post('/suppliers', createSupplier);
router.put('/suppliers/:id', updateSupplier);
router.get('/suppliers/:id/ledger', getSupplierLedger);
router.post('/suppliers/:id/payments', recordSupplierPayment);

// Customers
router.get('/customers', listCustomers);
router.post('/customers', createCustomer);
router.get('/customers/:id/history', getCustomerHistory);
router.post('/customers/:id/payments', recordCustomerPayment);

// Online Inquiries (Admin/Staff)
router.get('/inquiries', listInquiries);
router.patch('/inquiries/:id/status', updateInquiryStatus);

// Daybook
router.get('/daybook', listDaybookEntries);
router.post('/daybook', createManualDaybookEntry);

// Settings & Staff (Admin only for staff management & store profile updates)
router.get('/settings/store', getStoreSettings);
router.get('/settings/backup', requireRole('ADMIN'), downloadDatabaseBackup);
router.put('/settings/store', requireRole('ADMIN'), updateStoreSettings);
router.get('/settings/staff', requireRole('ADMIN'), listStaffUsers);
router.post('/settings/staff', requireRole('ADMIN'), createStaffUser);
router.patch('/settings/staff/:id/toggle', requireRole('ADMIN'), toggleStaffActive);

export default router;
