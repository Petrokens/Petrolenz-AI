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
      className="landing-resources-subnav sticky top-[4.5rem] z-30 border-y border-slate-200/90 bg-[#eef2f7]/95 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-[1280px] justify-center px-5 py-2.5 lg:px-10">
        <div className="landing-resources-subnav__tabs inline-flex items-stretch">
          {TABS.map((tab) => {
            const active = tab.match(pathname);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                aria-current={active ? 'page' : undefined}
                className={`landing-resources-subnav__tab text-sm font-semibold ${
                  active
                    ? 'landing-resources-subnav__tab--active bg-[#0b4d99] text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
