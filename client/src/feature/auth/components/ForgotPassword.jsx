import { useState } from 'react';
import { Link } from 'react-router-dom';
import { sendForgotPasswordEmail } from '@/services/authService';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Loader2, Mail, ShieldCheck } from 'lucide-react';
import icon from '@/assets/icon.png';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await sendForgotPasswordEmail(email);
      toast.success(data?.message || 'If an account exists, check your email for a reset link.');
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to send email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[460px]">
      <img src={icon} alt="App icon" className="mx-auto h-[128px] w-[128px] object-contain" />

      <h2 className="mt-3 text-center text-[38px] font-semibold leading-tight text-[#0f172a] sm:text-[40px]">
        Forgot Password?
      </h2>
      <p className="mt-1 text-center text-sm text-[#6b7280]">
        No worries. We&apos;ll send a reset link to your email.
      </p>
      <div className="mx-auto mt-2 h-[3px] w-[56px] rounded-full bg-[#6a73ff]" />

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-[13px] font-medium text-[#374151]"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a0a6b4]" />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your registered email"
              className="h-11 w-full rounded-[10px] bg-[#eef2fb] pl-10 pr-4 text-[13px] text-[#111827] outline-none transition focus:bg-white focus:ring-2 focus:ring-[#5b82ff]/15"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#2d7df5] to-[#6f41f5] text-[16px] font-semibold text-white shadow-[0_10px_28px_rgba(74,116,247,0.35)] transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
        </button>

        <Link
          to="/login"
          className="inline-flex w-full items-center justify-center gap-1.5 text-sm font-medium text-[#5b82ff] transition hover:text-[#3f6ef3]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Login
        </Link>
      </form>

      <p className="mt-4 text-center text-xs text-[#7b8497]">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-[#5b82ff]" />
          Secure and encrypted password recovery
        </span>
      </p>
      <p className="mt-2 text-center text-[11px] text-[#9aa3b3]">
        © {new Date().getFullYear()} Petrokens. All rights reserved.
      </p>
    </div>
  );
}
