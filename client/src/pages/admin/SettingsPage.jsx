import React, { useState, useEffect } from 'react';
import { Save, UserPlus, KeyRound, Loader2, Download } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function SettingsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'ADMIN';

  const [store, setStore] = useState({
    storeName: '',
    address: '',
    dlNumber: '',
    gstin: '',
    timings: '',
    whatsappNumber: '',
    email: '',
  });
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingBackup, setDownloadingBackup] = useState(false);

  const [newStaff, setNewStaff] = useState({
    name: '',
    username: '',
    mobile: '',
    password: '',
    role: 'STAFF',
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  const loadSettings = async () => {
    setLoading(true);
    try {
      const storeRes = await api.get('/settings/store');
      const s = storeRes.data;
      setStore({
        storeName: s.store_name || '',
        address: s.address || '',
        dlNumber: s.dl_number || '',
        gstin: s.gstin || '',
        timings: s.timings || '',
        whatsappNumber: s.whatsapp_number || '',
        email: s.email || '',
      });
      if (isAdmin) {
        const staffRes = await api.get('/settings/staff');
        setStaff(staffRes.data);
      }
    } catch {
      showToast('Failed to load settings.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, [isAdmin]);

  const handleSaveStore = async (e) => {
    e.preventDefault();
    try {
      await api.put('/settings/store', store);
      showToast('Store profile updated!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update store profile.', 'error');
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      await api.post('/settings/staff', newStaff);
      showToast('Staff account created!');
      setNewStaff({ name: '', username: '', mobile: '', password: '', role: 'STAFF' });
      loadSettings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create staff user.', 'error');
    }
  };

  const handleToggleStaff = async (id) => {
    try {
      await api.patch(`/settings/staff/${id}/toggle`);
      showToast('Staff status updated.');
      loadSettings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update staff status.', 'error');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/change-password', pwForm);
      showToast('Password updated successfully!');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update password.', 'error');
    }
  };

  const handleDownloadBackup = async () => {
    setDownloadingBackup(true);
    try {
      const response = await api.get('/settings/backup', { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `shri-sai-medical-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Database backup downloaded.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to download database backup.', 'error');
    } finally {
      setDownloadingBackup(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-[#0F766E]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Staff &amp; Store Settings</h1>
        <p className="text-sm text-[#475569]">
          Manage store license details, staff access accounts, and your login password.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Store Profile */}
        <form
          onSubmit={handleSaveStore}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
        >
          <h2 className="text-base font-bold text-[#0F172A]">Store Profile</h2>
          <input
            type="text"
            disabled={!isAdmin}
            value={store.storeName}
            onChange={(e) => setStore((p) => ({ ...p, storeName: e.target.value }))}
            placeholder="Store Name"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm disabled:bg-slate-50"
          />
          <input
            type="text"
            disabled={!isAdmin}
            value={store.address}
            onChange={(e) => setStore((p) => ({ ...p, address: e.target.value }))}
            placeholder="Address"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm disabled:bg-slate-50"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              disabled={!isAdmin}
              value={store.dlNumber}
              onChange={(e) => setStore((p) => ({ ...p, dlNumber: e.target.value }))}
              placeholder="Drug License No."
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm disabled:bg-slate-50"
            />
            <input
              type="text"
              disabled={!isAdmin}
              value={store.gstin}
              onChange={(e) => setStore((p) => ({ ...p, gstin: e.target.value }))}
              placeholder="GSTIN"
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm disabled:bg-slate-50"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              disabled={!isAdmin}
              value={store.timings}
              onChange={(e) => setStore((p) => ({ ...p, timings: e.target.value }))}
              placeholder="Timings"
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm disabled:bg-slate-50"
            />
            <input
              type="tel"
              maxLength={10}
              disabled={!isAdmin}
              value={store.whatsappNumber}
              onChange={(e) =>
                setStore((p) => ({
                  ...p,
                  whatsappNumber: e.target.value.replace(/\D/g, '').slice(0, 10),
                }))
              }
              placeholder="WhatsApp (10 digits)"
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm disabled:bg-slate-50"
            />
          </div>
          {isAdmin && (
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0D9488]"
            >
              <Save className="h-4 w-4" />
              <span>Save Store Profile</span>
            </button>
          )}
        </form>

        {/* Change Password */}
        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-[#0F766E]" />
            <h2 className="text-base font-bold text-[#0F172A]">Change My Password</h2>
          </div>
          <input
            type="password"
            required
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="New Password (min 6 chars)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0D9488]"
          >
            <span>Update Password</span>
          </button>
        </form>
      </div>

      {/* Staff Accounts (Admin Only) */}
      {isAdmin && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-[#0F172A]">Staff Accounts (Admin Only)</h2>

          <form onSubmit={handleAddStaff} className="grid gap-3 sm:grid-cols-5">
            <input
              type="text"
              required
              placeholder="Full Name (no digits)"
              value={newStaff.name}
              onChange={(e) => setNewStaff((p) => ({ ...p, name: e.target.value }))}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Username"
              value={newStaff.username}
              onChange={(e) => setNewStaff((p) => ({ ...p, username: e.target.value }))}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="tel"
              required
              maxLength={10}
              placeholder="10-Digit Mobile"
              value={newStaff.mobile}
              onChange={(e) =>
                setNewStaff((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))
              }
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password (min 6)"
              value={newStaff.password}
              onChange={(e) => setNewStaff((p) => ({ ...p, password: e.target.value }))}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0D9488]"
            >
              <UserPlus className="h-4 w-4" />
              <span>Add Staff</span>
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-[#475569]">
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 px-3">Username</th>
                  <th className="py-2 px-3">Mobile</th>
                  <th className="py-2 px-3">Role</th>
                  <th className="py-2 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staff.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-3 font-semibold">{u.name}</td>
                    <td className="py-2.5 px-3 font-mono text-xs">{u.username}</td>
                    <td className="py-2.5 px-3 text-xs">{u.mobile}</td>
                    <td className="py-2.5 px-3 text-xs font-semibold text-[#0F766E]">{u.role}</td>
                    <td className="py-2.5 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleStaff(u.id)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          u.is_active
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-red-50 text-[#DC2626] hover:bg-red-100'
                        }`}
                      >
                        {u.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isAdmin && (
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">Database Backup</h2>
            <p className="mt-1 text-sm text-[#475569]">
              Download all application tables as JSON. The file contains sensitive business and staff data; store it securely.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadBackup}
            disabled={downloadingBackup}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0D9488] disabled:cursor-wait disabled:opacity-70"
          >
            {downloadingBackup ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            <span>{downloadingBackup ? 'Preparing Backup...' : 'Download Database Backup (JSON)'}</span>
          </button>
        </section>
      )}
    </div>
  );
}
