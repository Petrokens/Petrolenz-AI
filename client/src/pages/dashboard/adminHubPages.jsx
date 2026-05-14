function AdminHubShell({ title, description, children }) {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <header>
        <h1 className="text-2xl font-bold text-[#0B4D99] dark:text-blue-300">{title}</h1>
        {description ? (
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{description}</p>
        ) : null}
      </header>
      <section className="rounded-xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-6">
        {children}
      </section>
    </div>
  );
}

export { default as EnvSettings } from './EnvSettings';
export { default as UserManagement } from './UserManagement';
export { default as RoleManagement } from './RoleManagement';
export { default as AccessControl } from './AccessControl';
export { default as AuditReports } from './AuditReports';

export function SystemLogs() {
  return (
    <AdminHubShell
      title="System logs"
      description="Technical logs for troubleshooting and support."
    >
      <p className="text-sm text-gray-700 dark:text-gray-200">
        Log streaming or downloads can be attached to your logging pipeline from this view.
      </p>
    </AdminHubShell>
  );
}
