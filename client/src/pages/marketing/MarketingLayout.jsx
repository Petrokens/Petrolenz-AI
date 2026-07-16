import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, ChevronRight, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import logo from '@/assets/logo.png';
import '@/pages/Landing.css';
import { MARKETING_PAGES, navLinks } from './config';
import { MarketingFooter } from './components/MarketingFooter';
import { PageBanner } from './components/PageBanner';
import { DemoRequestModal } from './components/DemoRequestModal';


function NavWords({ label }) {
  const words = label.split(' ');
  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-x-2">
      {words.map((word) => (
        <span key={word}>{word}</span>
      ))}
    </span>
  );
}

function isChildActive(child, pathname, parentTo) {
  if (child.to === parentTo) {
    return pathname === child.to;
  }
  return pathname === child.to || pathname.startsWith(`${child.to}/`);
}

function isNavLinkActive(link, pathname) {
  if (link.children?.length) {
    return pathname === link.to || pathname.startsWith(`${link.to}/`);
  }
  return pathname === link.to;
}

function NavLink({ to, label, subtitle, children, onClick, dark, accent, isActive, pathname }) {
  const hasChildren = Boolean(children?.length);

  return (
    <div className="landing-nav-item group relative min-w-0">
      <Link
        to={to}
        onClick={onClick}
        style={{ '--nav-accent': accent }}
        aria-current={isActive ? 'page' : undefined}
        aria-haspopup={hasChildren ? 'menu' : undefined}
        className={`landing-nav-link relative block min-w-0 rounded-xl px-2 py-1.5 text-[10px] transition-all duration-300 xl:px-2.5 xl:text-[11px] 2xl:px-3 2xl:text-xs ${
          isActive
            ? dark
              ? 'bg-white/12 text-white'
              : 'bg-white text-[color:var(--nav-accent)] shadow-sm'
            : ''
        } ${
          dark
            ? 'font-black uppercase tracking-[0.05em] text-white/90 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent'
            : 'font-black uppercase tracking-[0.05em] text-slate-800 hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4d99]/35 focus-visible:ring-offset-2 focus-visible:ring-offset-white 2xl:tracking-[0.07em]'
        }`}
      >
        <span className="inline-flex items-center gap-0.5">
          <NavWords label={label} />
          {hasChildren ? (
            <ChevronDown className="h-3 w-3 shrink-0 opacity-70" strokeWidth={2.5} aria-hidden />
          ) : null}
        </span>
        <span
          className={`absolute bottom-0 left-1/2 h-[2px] w-0 -translate-x-1/2 rounded-full transition-all duration-300 group-hover:w-[70%] ${
            dark ? 'opacity-90' : ''
          }`}
          style={{ backgroundColor: accent }}
          aria-hidden
        />
      </Link>
      {hasChildren ? (
        <div
          className={`landing-nav-dropdown pointer-events-none absolute left-1/2 top-[calc(100%+0.35rem)] z-50 w-[15.5rem] -translate-x-1/2 rounded-xl border px-3.5 py-2.5 opacity-0 shadow-xl transition-all duration-200 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 ${
            dark
              ? 'border-white/15 bg-[#1a2233]/95 text-white backdrop-blur-md'
              : 'border-slate-200/90 bg-white/98 text-slate-700 backdrop-blur-sm'
          }`}
          role="menu"
        >
          {subtitle ? (
            <p
              className={`mb-2 border-b pb-2 text-[11px] font-bold leading-snug ${
                dark ? 'border-white/10 text-white/85' : 'border-slate-100 text-slate-600'
              }`}
            >
              {subtitle}
            </p>
          ) : null}
          <ul className="flex flex-col gap-0.5">
            {children.map((child) => {
              const childActive = isChildActive(child, pathname, to);
              return (
                <li key={child.to} role="none">
                  <Link
                    to={child.to}
                    onClick={onClick}
                    role="menuitem"
                    aria-current={childActive ? 'page' : undefined}
                    className={`block rounded-lg px-2.5 py-2 text-xs font-bold transition ${
                      childActive
                        ? dark
                          ? 'bg-white/12 text-white'
                          : 'bg-[#eef2f7] text-[#0b4d99]'
                        : dark
                          ? 'text-white/85 hover:bg-white/10 hover:text-white'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {child.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : subtitle ? (
        <div
          className={`landing-nav-dropdown pointer-events-none absolute left-1/2 top-[calc(100%+0.35rem)] z-50 w-[15.5rem] -translate-x-1/2 rounded-xl border px-3.5 py-2.5 opacity-0 shadow-xl transition-all duration-200 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 ${
            dark
              ? 'border-white/15 bg-[#1a2233]/95 text-white backdrop-blur-md'
              : 'border-slate-200/90 bg-white/98 text-slate-700 backdrop-blur-sm'
          }`}
          role="tooltip"
        >
          <p
            className={`text-[11px] font-bold leading-snug ${
              dark ? 'text-white/85' : 'text-slate-600'
            }`}
          >
            {subtitle}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export default function MarketingLayout({ children, showBanner = true }) {
  const { pathname } = useLocation();
  const isHome = pathname === MARKETING_PAGES.home;
  const activeNav = navLinks.find((link) => isNavLinkActive(link, pathname)) ?? null;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const headerScrolled = scrolled || !isHome;

  useEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, [pathname]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="landing-page font-sans min-h-screen bg-[#f4f7fc] text-slate-900 antialiased"
    >
      <header
        className={`landing-header font-sans fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          headerScrolled ? 'landing-header--scrolled' : 'landing-header--hero'
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="landing-header-inner mx-auto w-full max-w-[1440px] px-5 py-3.5 lg:px-12 lg:py-4 xl:px-14"
        >
          <motion.div className="grid w-full grid-cols-[1fr_auto] items-center gap-4 xl:grid-cols-[auto_minmax(0,1fr)_auto] xl:gap-8">
            <Link to={MARKETING_PAGES.home} className="flex shrink-0 items-center justify-self-start">
              <img
                src={logo}
                alt="Petrolenz"
                className={`h-11 w-auto shrink-0 transition-all sm:h-12 lg:h-14 ${headerScrolled ? '' : 'brightness-0 invert'}`}
              />
            </Link>

            <div className="landing-nav-glow-wrap">
              <nav
                className={`landing-header-nav ${
                  headerScrolled ? 'landing-header-nav--scrolled' : 'landing-header-nav--hero'
                }`}
              >
                {navLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    {...link}
                    dark={!headerScrolled}
                    pathname={pathname}
                    isActive={isNavLinkActive(link, pathname)}
                  />
                ))}
              </nav>
            </div>

            <motion.div
              className="flex shrink-0 items-center justify-end justify-self-end gap-2 sm:gap-3"
              whileHover={{ scale: 1 }}
            >
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="hidden sm:block">
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-black transition ${
                    headerScrolled
                      ? 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                      : 'border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/15'
                  }`}
                >
                  Get Demo
                </button>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="hidden sm:block">
                <Link
                  to="/login"
                  className={`landing-header-cta landing-glow-cta inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-black transition ${
                    headerScrolled
                      ? 'landing-header-cta--scrolled text-white'
                      : 'bg-white text-slate-900 shadow-lg shadow-black/20 hover:bg-white/95'
                  }`}
                >
                  Sign in
                  <ArrowRight
                    className={`h-4 w-4 ${headerScrolled ? 'text-white' : 'text-slate-900'}`}
                    strokeWidth={2.5}
                  />
                </Link>
              </motion.div>

              <button
                type="button"
                className={`rounded-lg p-2 xl:hidden ${headerScrolled ? 'text-slate-700' : 'text-white'}`}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                onClick={() => setMobileMenuOpen((o) => !o)}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </motion.div>
          </motion.div>
        </motion.div>

        {mobileMenuOpen && (
          <div className="landing-header-mobile border-t border-slate-200/80 bg-gradient-to-b from-white to-slate-50 px-5 py-5 shadow-xl xl:hidden">
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) =>
                link.children?.length ? (
                  <div
                    key={link.to}
                    className={`rounded-xl px-4 py-3.5 ${
                      isNavLinkActive(link, pathname) ? 'bg-slate-100/90' : ''
                    }`}
                  >
                    <Link
                      to={link.to}
                      onClick={() => setMobileMenuOpen(false)}
                      style={{ '--nav-accent': link.accent }}
                      aria-current={pathname === link.to ? 'page' : undefined}
                      className="landing-nav-link-mobile flex flex-col gap-1"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: link.accent }}
                          aria-hidden
                        />
                        <span className="text-sm font-black uppercase tracking-[0.07em] text-slate-900">
                          <NavWords label={link.label} />
                        </span>
                      </span>
                      {link.subtitle ? (
                        <span className="pl-5 text-xs font-bold leading-snug text-slate-600">
                          {link.subtitle}
                        </span>
                      ) : null}
                    </Link>
                    <div className="mt-2 flex flex-col gap-1 pl-5">
                      {link.children.map((child) => {
                        const childActive = isChildActive(child, pathname, link.to);
                        return (
                          <Link
                            key={child.to}
                            to={child.to}
                            onClick={() => setMobileMenuOpen(false)}
                            aria-current={childActive ? 'page' : undefined}
                            className={`rounded-lg px-3 py-2 text-sm font-bold transition ${
                              childActive
                                ? 'bg-white text-[#0b4d99] shadow-sm'
                                : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                            }`}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    style={{ '--nav-accent': link.accent }}
                    aria-current={pathname === link.to ? 'page' : undefined}
                    className={`landing-nav-link-mobile flex flex-col gap-1 rounded-xl px-4 py-3.5 ${
                      pathname === link.to ? 'bg-slate-100/90' : ''
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: link.accent }}
                        aria-hidden
                      />
                      <span className="text-sm font-black uppercase tracking-[0.07em] text-slate-900">
                        <NavWords label={link.label} />
                      </span>
                    </span>
                    {link.subtitle ? (
                      <span className="pl-5 text-xs font-bold leading-snug text-slate-600">
                        {link.subtitle}
                      </span>
                    ) : null}
                  </Link>
                ),
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setDemoModalOpen(true);
                }}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3.5 text-sm font-black text-slate-800"
              >
                Get Demo
              </button>
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="landing-header-cta landing-header-cta--scrolled mt-2 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-black text-white"
              >
                Sign in
                <ArrowRight className="h-4 w-4" />
              </Link>
            </nav>
          </div>
        )}
      </header>

      {!isHome && showBanner && activeNav ? (
        <PageBanner label={activeNav.label} subtitle={activeNav.subtitle} accent={activeNav.accent} />
      ) : null}

      {children}

      <MarketingFooter />

      <DemoRequestModal
        open={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        source="header-get-demo"
      />
    </motion.div>
  );
}
