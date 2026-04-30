// src/features/admin/pages/CreateUser.jsx
import CreateUserForm from '../../feature/admin/components/CreateUserForm';
import { CheckCircle2, ShieldCheck, UserCog, Users } from 'lucide-react';

export default function CreateUser() {
  return (
    <div className="relative mx-auto w-full max-w-6xl px-2 pb-8 pt-3 sm:px-4">
      <div className="pointer-events-none absolute -right-20 top-8 h-48 w-48 rounded-full bg-blue-200/45 blur-3xl dark:bg-blue-800/30" />
      <div className="pointer-events-none absolute -left-10 top-44 h-44 w-44 rounded-full bg-indigo-200/45 blur-3xl dark:bg-indigo-800/20" />

      <div className="mb-6 rounded-3xl border border-slate-200/90 bg-gradient-to-r from-white to-slate-50 px-5 py-5 shadow-[0_14px_45px_rgba(15,23,42,0.08)] backdrop-blur-sm dark:border-slate-700 dark:from-[#121827] dark:to-[#151d2d] sm:px-7">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100 dark:bg-blue-900/35 dark:text-blue-300 dark:ring-blue-800/50">
            <UserCog className="h-3.5 w-3.5" />
            User Administration
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 dark:ring-emerald-800/50">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Access Control Enabled
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-[32px]">
          Create New User
        </h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          Add team members with secure credentials and role-based dashboard access.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <CreateUserForm />

        <aside className="h-fit rounded-3xl border border-slate-200/90 bg-gradient-to-b from-white to-slate-50 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.08)] dark:border-slate-700 dark:from-[#141b2a] dark:to-[#131a29]">
          <h2 className="text-sm font-semibold tracking-wide text-slate-900 dark:text-slate-100">Quick Guidance</h2>
          <div className="mt-4 space-y-3.5 text-sm text-slate-600 dark:text-slate-300">
            <div className="flex items-start gap-2.5">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
              <p>Use clear usernames to keep team management simple.</p>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
              <p>Assign least-privilege roles for better system security.</p>
            </div>
            <div className="rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 text-xs leading-relaxed text-blue-700 dark:border-blue-800/60 dark:bg-blue-900/20 dark:text-blue-300">
              Newly created users can sign in immediately after creation.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
