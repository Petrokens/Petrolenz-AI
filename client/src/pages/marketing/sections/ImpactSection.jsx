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


export function ImpactSection() {
  return (
<section className="scroll-mt-28 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Platform impact</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Delivering Measurable Business Outcomes
            </h2>
            <p className="mt-5 text-base text-slate-600 sm:text-lg">
              Petrolenz is designed to deliver quantifiable improvements across engineering,
              procurement, and construction—reducing effort, rework, and risk at every stage.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {PLATFORM_IMPACT_METRICS.map((metric, i) => {
              const MetricIcon = metric.icon;
              return (
                <motion.article
                  key={metric.label}
                  {...fadeUp}
                  transition={{ ...fadeUp.transition, delay: 0.06 + i * 0.05 }}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.12)] transition hover:shadow-[0_18px_44px_-20px_rgba(15,23,42,0.2)] sm:p-7"
                >
                  <span
                    className="absolute inset-x-0 top-0 h-1"
                    style={{ background: metric.accent }}
                    aria-hidden
                  />
                  <div
                    className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-70 blur-2xl"
                    style={{ background: metric.accentSoft }}
                    aria-hidden
                  />
                  <div className="relative flex items-start justify-between gap-3">
                    <p
                      className="text-3xl font-extrabold tracking-tight sm:text-[2.1rem]"
                      style={{ color: metric.accent }}
                    >
                      {metric.value}
                    </p>
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm transition duration-300 group-hover:scale-105"
                      style={{ backgroundColor: metric.accentSoft, color: metric.accent }}
                    >
                      <MetricIcon className="h-5 w-5" strokeWidth={2} aria-hidden />
                    </span>
                  </div>
                  <p className="relative mt-3 text-sm font-semibold leading-snug text-slate-800 sm:text-[0.9375rem]">
                    {metric.label}
                  </p>
                </motion.article>
              );
            })}
          </div>

          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.2 }}
            className="mt-8 flex flex-col items-center gap-4 rounded-2xl border border-blue-100 bg-gradient-to-r from-[#0b4d99]/[0.06] via-blue-50/80 to-cyan-50/60 px-6 py-6 text-center sm:flex-row sm:px-8 sm:text-left"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0b4d99] to-[#2563eb] text-white shadow-md">
              <Sparkles className="h-6 w-6" strokeWidth={1.75} aria-hidden />
            </span>
            <p className="text-sm font-medium leading-relaxed text-slate-800 sm:text-base">
              <strong className="font-bold text-[#0b4d99]">Significant improvement</strong> in
              project visibility, schedule predictability, and decision confidence.
            </p>
          </motion.div>
        </div>
      </section>
  );
}
