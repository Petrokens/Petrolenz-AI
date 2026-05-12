import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, Route } from 'lucide-react';
import { QA_QC_PROCESS, TGI_TBR_DASHBOARD } from '@/lib/dashboardPaths';

const PRODUCTS = [
  {
    id: 'qaqc',
    title: 'QA/QC',
    description:
      'Process engineering document QA/QC: upload drawings and datasheets, then generate a structured QA/QC report.',
    to: QA_QC_PROCESS,
    icon: ClipboardCheck,
    accent: 'from-[#4E8CFB] to-[#306fe0]',
  },
  {
    id: 'tgi-tbr',
    title: 'TGI/TBR',
    description:
      'Technical query and technical bulletin register workflow: upload documents and run the TGI/TBR report engine.',
    to: TGI_TBR_DASHBOARD,
    icon: Route,
    accent: 'from-[#0B4D99] to-[#1e6fd9]',
  },
];

export default function MasterDashboard() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#0f172a] dark:text-white">
          Products
        </h1>
        <p className="mt-1 text-sm text-[#5d6f9d] dark:text-[#9aa8d6]">
          Account pages use <span className="font-mono text-xs">/dashboard/profile</span> and{' '}
          <span className="font-mono text-xs">/dashboard/settings</span>. System and Administration links go to{' '}
          <span className="font-mono text-xs">/dashboard/qa-qc/…</span>. Open QA/QC from the cards or sidebar (
          <span className="font-mono text-xs">/dashboard/qa-qc/process</span>); TGI/TBR at{' '}
          <span className="font-mono text-xs">/dashboard/tgi-tbr/dashboard</span>.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {PRODUCTS.map((product) => {
          const Icon = product.icon;
          return (
            <button
              key={product.id}
              type="button"
              onClick={() => navigate(product.to)}
              className="group relative overflow-hidden rounded-2xl border border-[#c4d2f0] bg-white p-6 text-left shadow-[0_8px_30px_rgba(11,77,153,0.08)] transition hover:border-[#8eb4ff] hover:shadow-[0_12px_36px_rgba(11,77,153,0.12)] dark:border-[#2a3460] dark:bg-[#0d1431] dark:hover:border-[#4E8CFB]/50"
            >
              <div
                className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${product.accent} text-white shadow-md`}
              >
                <Icon className="h-6 w-6" aria-hidden />
              </div>
              <h2 className="text-lg font-semibold text-[#0B4D99] dark:text-blue-200">{product.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4f6490] dark:text-[#9aa8d6]">
                {product.description}
              </p>
              <span className="mt-4 inline-flex items-center text-sm font-medium text-[#306fe0] group-hover:underline dark:text-blue-300">
                Open dashboard →
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
