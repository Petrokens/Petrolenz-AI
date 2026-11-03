import { useState, useEffect } from 'react';
import { createUserByAdmin } from '@/services/authService';
import { getRoles } from '@/services/roleService';
import { AlertCircle, CheckCircle2, Lock, Mail, ShieldCheck, Info, User, UserPlus } from 'lucide-react';
import AdminSidebarAccessPicker from '@/feature/admin/components/AdminSidebarAccessPicker';
import {
  MASTER_ROLE_ID,
  isMasterAdminEmail,
  rolesForUserAssignment,
} from '@/lib/adminSidebarAccess';

const FALLBACK_ROLES = [
  { id: 1, name: 'admin' },
  { id: 2, name: 'user' },
];

export default function CreateUserForm() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role_id: '',
    admin_access: [],
  });

  const [roles, setRoles] = useState([]);
  const [message, setMessage] = useState('');
  const [rolesLoading, setRolesLoading] = useState(true);
  const [rolesError, setRolesError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const masterAdminSelected = isMasterAdminEmail(formData.email);
  const assignableRoles = rolesForUserAssignment(roles, formData.email);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const data = await getRoles();
        setRoles(Array.isArray(data) ? data : []);
        setRolesError(false);
      } catch (err) {
        console.error('Failed to load roles:', err);
        setRoles(FALLBACK_ROLES);
        setRolesError(true);
        setMessage('Roles API unavailable. Showing default roles.');
      } finally {
        setRolesLoading(false);
      }
    };
    fetchRoles();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'email') {
        if (isMasterAdminEmail(value)) {
          next.role_id = String(MASTER_ROLE_ID);
        } else if (Number(prev.role_id) === MASTER_ROLE_ID) {
          next.role_id = '';
        }
      }
      return next;
    });
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role_id: Number(formData.role_id),
        access_keys: masterAdminSelected ? undefined : formData.admin_access,
      };
      const res = await createUserByAdmin(payload);
      setMessage(`success:${res.message || 'User created successfully.'}`);
      setFormData({ username: '', email: '', password: '', role_id: '', admin_access: [] });
    } catch (err) {
      const msg = err?.response?.data?.error || 'Failed to create user. Please try again.';
      setMessage(`error:${msg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSuccess = message.startsWith('success:');
  const alertText = message.replace(/^(success:|error:)/, '');
  const baseInputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50 px-11 py-3 text-sm text-slate-800 placeholder:text-slate-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] transition-all duration-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-[#1c2231] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-[#1f2637] dark:focus:ring-blue-900/40';

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-b from-white to-slate-50/60 p-6 shadow-[0_24px_65px_rgba(15,23,42,0.12)] backdrop-blur-sm dark:border-slate-700 dark:from-[#141927] dark:to-[#121726] sm:p-8">
      <div className="mb-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:ring-blue-800/40">
          <UserPlus className="h-3.5 w-3.5" />
          Admin Action
        </span>
        <h2 className="mt-3 text-[24px] font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Add Team Member
        </h2>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          Create an account, assign a role, and choose which Administration sidebar links they can see.
        </p>
        <div className="mt-4 rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-[#1a2132] dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Info className="h-3.5 w-3.5 text-blue-500" />
            Tip:
          </span>{' '}
          Use official company email for better user traceability.
        </div>
      </div>

      {message && (
        <div
          className={`mb-5 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm ${
            isSuccess
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-900/20 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-900/20 dark:text-rose-300'
          }`}
        >
          {isSuccess ? (
            <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
          )}
          <span>{alertText}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Username
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              name="username"
              placeholder="e.g. johndoe"
              value={formData.username}
              onChange={handleChange}
              required
              className={baseInputClass}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              name="email"
              placeholder="e.g. john@example.com"
              value={formData.email}
              onChange={handleChange}
              required
              className={baseInputClass}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              name="password"
              placeholder="Strong password"
              value={formData.password}
              onChange={handleChange}
              required
              className={baseInputClass}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Role
          </label>
          {assignableRoles.length > 0 || masterAdminSelected ? (
            <div className="relative">
              <ShieldCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                name="role_id"
                value={formData.role_id}
                onChange={handleChange}
                required
                disabled={rolesLoading || masterAdminSelected}
                className={baseInputClass}
              >
                <option value="">
                  {rolesLoading ? 'Loading roles...' : '-- Select Role --'}
                </option>
                {(masterAdminSelected ? roles : assignableRoles).map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                    {rolesError ? ' (default)' : ''}
                  </option>
                ))}
              </select>
              {masterAdminSelected ? (
                <p className="mt-1.5 text-xs text-violet-700 dark:text-violet-300">
                  Master role is reserved for masteradmin@petrolenz.com.
                </p>
              ) : null}
            </div>
          ) : (
            <div className="relative">
              <ShieldCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                name="role_id"
                placeholder={rolesLoading ? 'Loading roles...' : 'Enter Role ID (e.g. 1)'}
                value={formData.role_id}
                onChange={handleChange}
                min="1"
                required
                disabled={rolesLoading}
                className={baseInputClass}
              />
            </div>
          )}
        </div>

        <AdminSidebarAccessPicker
          selectedKeys={formData.admin_access}
          locked={masterAdminSelected}
          disabled={isSubmitting}
          onChange={(admin_access) => setFormData((prev) => ({ ...prev, admin_access }))}
        />

        <div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(37,99,235,0.40)] transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 dark:focus:ring-offset-[#141927]"
          >
            {isSubmitting ? 'Creating User...' : 'Create User'}
          </button>
        </div>
      </form>
    </div>
  );
}
