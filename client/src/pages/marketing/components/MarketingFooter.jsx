import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronRight, Globe2, Mail, MapPin } from 'lucide-react';
import logo from '@/assets/logo.png';
import { FOOTER_WORKSPACES, FOOTER_LEGAL_LINKS, MARKETING_PAGES, navLinks } from '../config';
import { fadeUp } from '../motion';

const FOOTER_COLUMNS = [
  {
    title: 'Platform',
    links: [
      { to: MARKETING_PAGES.platform, label: 'Platform overview' },
      { to: MARKETING_PAGES.solutions, label: 'Solutions' },
      { to: MARKETING_PAGES.technology, label: 'Technology' },
      { to: MARKETING_PAGES.whyPetrolenz, label: 'Why Petrolenz' },
    ],
  },
  {
    title: 'Industries & insights',
    links: [
      { to: MARKETING_PAGES.industries, label: 'Industries' },
      { to: MARKETING_PAGES.resources, label: 'Resources' },
      { to: MARKETING_PAGES.aboutUs, label: 'About us' },
      { to: MARKETING_PAGES.contactUs, label: 'Contact us' },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="landing-footer scroll-mt-28">
      <div className="landing-footer__accent" aria-hidden />

      {/* CTA band — full width */}
      <div className="landing-footer-cta-band">
        <div className="landing-footer__mesh" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 py-12 sm:py-14 lg:px-10 lg:py-16">
          <motion.div
            {...fadeUp}
            className="flex flex-col items-center gap-8 text-center lg:flex-row lg:items-center lg:justify-between lg:text-left"
          >
            <div className="max-w-2xl">
              <p className="landing-footer-eyebrow">Start the conversation</p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-[2rem] lg:leading-tight">
                Ready to transform project execution?
              </h2>
              <p className="landing-footer-muted mt-3 text-sm leading-relaxed sm:text-base">
                Request a personalized Petrolenz demonstration today.
              </p>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:min-w-[17rem]">
              <a
                href="mailto:info@petrolenz.com?subject=Petrolenz%20Demonstration%20Request"
                className="landing-footer-cta-btn inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
              >
                Request Petrolenz Demo
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
              <Link
                to="/login"
                className="landing-footer-cta-ghost inline-flex items-center justify-center gap-2 rounded-xl border px-6 py-3.5 text-sm font-semibold transition hover:gap-2.5"
              >
                Sign in to the platform
                <ChevronRight className="h-4 w-4 opacity-70" aria-hidden />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main footer — full width */}
      <div className="landing-footer-main">
        <div className="mx-auto max-w-[1280px] px-5 py-12 sm:py-14 lg:px-10 lg:py-16">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1fr] lg:gap-8 xl:gap-10">
            {/* Brand */}
            <div className="sm:col-span-2 lg:col-span-1">
              <Link to={MARKETING_PAGES.home} className="inline-block">
                <img
                  src={logo}
                  alt="Petrolenz"
                  className="h-10 w-auto brightness-0 invert sm:h-11"
                />
              </Link>
              <p className="landing-footer-muted mt-4 max-w-xs text-sm leading-relaxed">
                PETROLENZ™ — the EPC Intelligence Platform for engineering organizations worldwide.
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {FOOTER_WORKSPACES.map((ws) => (
                  <li key={ws.label}>
                    <Link to={ws.to} className="landing-footer-workspace">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-white/90">
                        {ws.label}
                      </span>
                      <span className="landing-footer-muted mt-0.5 block text-xs">{ws.description}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Link columns */}
            {FOOTER_COLUMNS.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <p className="landing-footer-label">{column.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.to}>
                      <Link to={link.to} className="landing-footer-nav-link text-sm">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            {/* Legal */}
            <nav aria-label="Legal">
              <p className="landing-footer-label">Legal</p>
              <ul className="mt-4 space-y-2.5">
                {FOOTER_LEGAL_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="landing-footer-nav-link text-sm">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Connect */}
            <div>
              <p className="landing-footer-label">Connect</p>
              <ul className="mt-4 space-y-3">
                <li>
                  <a href="mailto:info@petrolenz.com" className="landing-footer-contact-link">
                    <Mail className="h-4 w-4 shrink-0" aria-hidden />
                    info@petrolenz.com
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.petrolenz.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="landing-footer-contact-link"
                  >
                    <Globe2 className="h-4 w-4 shrink-0" aria-hidden />
                    www.petrolenz.com
                  </a>
                </li>
                <li className="landing-footer-contact-link">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden />
                  <span>Petrolenz Product</span>
                </li>
              </ul>
              <Link
                to={MARKETING_PAGES.contactUs}
                className="landing-footer-link-cta mt-5 inline-flex items-center gap-1.5 text-sm font-semibold transition hover:gap-2"
              >
                Contact Petrolenz
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>

          {/* Quick nav strip */}
          <div className="landing-footer-quicknav mt-10 border-t border-white/10 pt-8">
            <p className="landing-footer-label mb-3">Explore</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="landing-footer-nav-link text-sm">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar — full width */}
      <div className="landing-footer-bottom">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-3 px-5 py-5 text-center sm:flex-row sm:text-left lg:px-10">
          <p className="landing-footer-muted text-xs">
            © {new Date().getFullYear()} Petrolenz. All rights reserved. PETROLENZ™ — The EPC
            Intelligence Platform.
          </p>
          <p className="landing-footer-muted text-xs">
            Global coverage: Middle East · Asia Pacific · Europe · Africa · Americas
          </p>
        </div>
      </div>
    </footer>
  );
}
