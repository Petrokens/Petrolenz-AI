import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Brain,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Globe2,
  Layers,
  Lightbulb,
  Link2,
  Network,
  PlayCircle,
  Settings2,
  Shield,
  Sparkles,
  TrendingUp,
  Users,
  Workflow,
} from 'lucide-react';
import logo from '@/assets/logo.png';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { FeaturedModuleCard } from '../components/FeaturedModuleCard';
import { EcosystemExplorer } from '../components/EcosystemExplorer';
import { MARKETING_PAGES } from '../config';
import {
  MODULE_ACCENTS,
  MODULE_CAPABILITY_PILLS,
  PLATFORM_BENEFIT_BAR,
  PLATFORM_IMPACT_METRICS,
  PLATFORM_SHOWCASE_STEPS,
  PROJECT_CHALLENGES,
  INDUSTRIES_SERVED,
  CAPABILITY_BADGES,
  WORKSPACE_HIGHLIGHTS,
  WHY_PILLARS,
  ecosystemDomains,
  intelligenceModules,
  platformCapabilities,
  stats,
} from '../data';


export function SolutionsModulesSection() {
  return (
<section className="landing-modules-section scroll-mt-28 py-20 sm:py-28">
        <div className="landing-modules-section__bg" aria-hidden />
        <div className="landing-modules-section__orb landing-modules-section__orb--a" aria-hidden />
        <div className="landing-modules-section__orb landing-modules-section__orb--b" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="flex flex-col gap-8 border-b border-slate-200/90 pb-10 lg:flex-row lg:items-end lg:justify-between lg:gap-12"
          >
            <div className="max-w-2xl">
              <SectionLabel>Platform capabilities</SectionLabel>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.35rem] lg:leading-tight">
                Platform Capabilities &amp; Eight Intelligence Modules
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Built around core project delivery functions—from deliverable quality and technical
                evaluation through cross-document consistency, revision impact, construction review,
                risk prediction, project controls, and engineering decision support.
              </p>
              <ul className="landing-modules-capability-row mt-6 flex flex-wrap gap-2">
                {MODULE_CAPABILITY_PILLS.map(({ icon: PillIcon, label }) => (
                  <li
                    key={label}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-sm"
                  >
                    <PillIcon className="h-3.5 w-3.5 text-[#2563eb]" strokeWidth={2.25} aria-hidden />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
              <span className="landing-modules-stat-pill landing-modules-stat-pill--glow">
                <span className="landing-modules-stat-pill__value">8</span>
                <span className="landing-modules-stat-pill__label">Intelligence modules</span>
              </span>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <span className="landing-modules-live-dot" aria-hidden />
                Modular · expandable architecture
              </div>
            </div>
          </motion.div>

          {(() => {
            const featured = intelligenceModules.filter((m) => m.featured);
            const catalog = intelligenceModules.filter((m) => !m.featured);
            if (!featured.length) return null;
            return (
              <>
                <div className="mt-12 space-y-8">
                  {featured.map((mod, i) => (
                    <FeaturedModuleCard key={mod.title} mod={mod} delay={0.06 + i * 0.08} />
                  ))}
                </div>

                <p className="landing-modules-catalog-label mt-10 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
                  Additional modules
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
                </p>

                <div className="mt-6 space-y-8">
                  {catalog.map((mod, i) => (
                    <FeaturedModuleCard key={mod.title} mod={mod} delay={0.12 + i * 0.06} />
                  ))}
                </div>

                <motion.div
                  {...fadeUp}
                  transition={{ ...fadeUp.transition, delay: 0.35 }}
                  className="landing-modules-footer-cta mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-gradient-to-r from-white via-slate-50/90 to-blue-50/40 px-6 py-5 sm:flex-row sm:px-8"
                >
                  <div className="flex items-center gap-4 text-center sm:text-left">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0b4d99] to-[#2563eb] text-white shadow-md">
                      <Brain className="h-6 w-6" strokeWidth={1.75} aria-hidden />
                    </span>
                    <div>
                      <p className="font-bold text-slate-900">One platform, every module</p>
                      <p className="mt-0.5 text-sm text-slate-600">
                        Deploy the modules you need today — add more as your program matures.
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/login"
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#0b4d99] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 transition hover:bg-[#093d7a] hover:shadow-xl"
                  >
                    Get started
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </motion.div>
              </>
            );
          })()}
        </div>
      </section>
  );
}
