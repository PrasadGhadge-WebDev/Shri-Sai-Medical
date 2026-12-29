import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { Lock, User, ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import MedicalLogo from '../components/common/MedicalLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please enter a username or mobile number and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(username.trim(), password);
      showToast(`Welcome back, ${user.name}!`);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to sign in. Check server & credentials.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F8FAFC] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="flex justify-center">
          <MedicalLogo />
        </div>

        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] ring-1 ring-inset ring-teal-200">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-[#0F172A]">Staff &amp; Admin Portal</h1>
              <p className="text-xs text-[#475569]">
                Sign in to manage billing, stock, expiry &amp; daybook
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-username" className="block text-sm font-semibold text-[#0F172A]">
                Username or Mobile
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username or mobile number"
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold text-[#0F172A]">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#DC2626]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#0D9488] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{submitting ? 'Signing in...' : 'Sign In to Portal'}</span>
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5 text-xs text-[#475569]">
            <p className="font-semibold text-[#0F172A]">Default Seed Credentials:</p>
            <p className="mt-1">
              Admin: <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[#0F766E]">admin</code> /{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[#0F766E]">Admin@123</code>
            </p>
            <p className="mt-0.5">
              Staff: <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[#0F766E]">staff</code> /{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[#0F766E]">Staff@123</code>
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F766E] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Public Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
