import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../../../services/authService';
import { useSessionAuth } from '@/context/SessionAuthContext';
import { toast } from 'react-hot-toast';
import { ArrowRight, Eye, EyeOff, Facebook, Loader2, Lock, Mail, Shield } from 'lucide-react';
import icon from '@/assets/icon.png';

export default function LoginForm() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();
  const { markLoggedIn } = useSessionAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await loginUser(form);
      markLoggedIn(data.accessToken);
      toast.success('Login successful!');
      rememberMe
        ? localStorage.setItem('savedEmail', form.email)
        : localStorage.removeItem('savedEmail');
      navigate('/dashboard');
    } catch (err) {
      const message =
        err?.code === 'ECONNABORTED' || err?.message === 'Network Error'
          ? 'Cannot reach the API server. Start the backend (server) and check VITE_API_BASE_URL in client/.env.'
          : err?.response?.data?.error || 'Login failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[460px]">
      <img src={icon} alt="App icon" className="mx-auto h-[140px] w-[140px] object-contain" />

      <h2 className="mt-3 text-center text-[38px] font-semibold leading-tight text-[#0f172a] sm:text-[40px]">
        Welcome Back!
      </h2>
      <p className="mt-1 text-center text-sm text-[#6b7280]">Sign in to continue to AI QC Checker</p>
      <div className="mx-auto mt-2 h-[3px] w-[56px] rounded-full bg-[#6a73ff]" />

      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-[13px] font-medium text-[#374151]">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a0a6b4]" />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              className="h-11 w-full rounded-[10px] bg-[#eef2fb] pl-10 pr-4 text-[13px] text-[#111827] outline-none transition focus:bg-white focus:ring-2 focus:ring-[#5b82ff]/15"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-[13px] font-medium text-[#374151]">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a0a6b4]" />
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              className="h-11 w-full rounded-[10px] bg-[#eef2fb] pl-10 pr-11 text-[13px] text-[#111827] outline-none transition focus:bg-white focus:ring-2 focus:ring-[#5b82ff]/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-3.5 flex items-center text-[#a0a6b4] hover:text-[#6b7280]"
              title={showPassword ? 'Hide Password' : 'Show Password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs sm:text-sm">
          <label className="flex items-center gap-2 text-[#4b5563]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-[#d1d5db] accent-[#5b82ff]"
            />
            <span>Remember me</span>
          </label>
          <Link to="/forgot-password" className="font-medium text-[#5b82ff] hover:underline">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#2d7df5] to-[#6f41f5] text-[22px] font-semibold text-white shadow-[0_10px_28px_rgba(74,116,247,0.35)] transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70 sm:text-[24px]"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign in'}
          {!loading && <ArrowRight className="h-5 w-5" />}
        </button>
      </form>

      <div className="mt-3 flex items-center gap-4">
        <div className="h-px flex-1 bg-[#e5e7eb]" />
        <span className="text-xs text-[#6b7280] sm:text-sm">or continue with</span>
        <div className="h-px flex-1 bg-[#e5e7eb]" />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <button
          type="button"
          className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-white text-sm font-medium text-[#374151] shadow-[0_6px_18px_rgba(15,23,42,0.06)] transition hover:bg-[#f8fafc]"
        >
          <svg viewBox="0 0 48 48" className="h-4 w-4" aria-hidden="true">
            <path
              fill="#FFC107"
              d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12 s5.373-12,12-12c3.059,0,5.842,1.154,7.955,3.045l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24 s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
            />
            <path
              fill="#FF3D00"
              d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.955,3.045 l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
            />
            <path
              fill="#4CAF50"
              d="M24,44c5.166,0,9.86-1.977,13.409-5.193l-6.19-5.238C29.154,35.091,26.715,36,24,36 c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
            />
            <path
              fill="#1976D2"
              d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.085,5.571 c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.204,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
            />
          </svg>
          Google
        </button>
        <button
          type="button"
          className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-white text-sm font-medium text-[#374151] shadow-[0_6px_18px_rgba(15,23,42,0.06)] transition hover:bg-[#f8fafc]"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
            <path fill="#f25022" d="M1 1h10v10H1z" />
            <path fill="#7fba00" d="M13 1h10v10H13z" />
            <path fill="#00a4ef" d="M1 13h10v10H1z" />
            <path fill="#ffb900" d="M13 13h10v10H13z" />
          </svg>
          Microsoft
        </button>
        <button
          type="button"
          className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-white text-sm font-medium text-[#374151] shadow-[0_6px_18px_rgba(15,23,42,0.06)] transition hover:bg-[#f8fafc]"
        >
          <Facebook className="h-4 w-4 text-[#1877F2]" />
          Facebook
        </button>
      </div>

      <p className="mt-3 text-center text-xs text-[#7b8497]">
        <span className="inline-flex items-center gap-1">
          <Shield className="h-3.5 w-3.5 text-[#5b82ff]" />
          Your data is protected with enterprise-grade security
        </span>
      </p>
      <p className="mt-2 text-center text-[11px] text-[#9aa3b3]">
        © {new Date().getFullYear()} Petrokens. All rights reserved.
      </p>
    </div>
  );
}
