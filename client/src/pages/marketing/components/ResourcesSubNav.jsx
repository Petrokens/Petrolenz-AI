import { Link, useLocation } from 'react-router-dom';
import { MARKETING_PAGES } from '../config';

const TABS = [
  { to: MARKETING_PAGES.resources, label: 'All resources', match: (path) => path === MARKETING_PAGES.resources },
  {
    to: MARKETING_PAGES.caseStudies,
    label: 'Case studies',
    match: (path) => path.startsWith(MARKETING_PAGES.caseStudies),
  },
];

export function ResourcesSubNav() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Resources sections"
      className="sticky top-[4.5rem] z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-[1280px] gap-1 overflow-x-auto px-5 py-3 lg:px-10">
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={active ? 'page' : undefined}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                active
                  ? 'bg-[#0b4d99] text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
