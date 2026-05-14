import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, Route } from 'lucide-react';
import { QA_QC_PROCESS, TBE_TQ_DASHBOARD } from '@/lib/dashboardPaths';

const PRODUCTS = [
  {
    id: 'qaqc',
    title: 'QA/QC',
    description:
      'Engineering QA/QC across all disciplines—process, piping, mechanical, electrical, instrumentation, HVAC, telecom, HSE, civil & structural, and general deliverables. Upload project documents and generate a structured QA/QC report from the workspace that matches your department.',
    to: QA_QC_PROCESS,
    icon: ClipboardCheck,
    accent: 'from-[#4E8CFB] to-[#306fe0]',
  },
  {
    id: 'tbe-tq',
    title: 'TBE & TQ',
    description:
      'Technical Bid Evaluation (TBE) and Technical Query (TQ) for procurement and project packages—upload enquiry documents, vendor proposals, tabulations, or technical correspondence and run the structured TBE & TQ report engine.',
    to: TBE_TQ_DASHBOARD,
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
