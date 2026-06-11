import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronRight } from 'lucide-react';
import heroBgVideo from '@/assets/bg.mkv?url';
import { MARKETING_PAGES } from '../config';
import { intelligenceModules, stats } from '../data';
import { use3DTilt } from '../hooks/use3DTilt';

export function HeroSection() {
  const heroHubTilt = use3DTilt(12);

  return (
<section
        id="top"
        className="relative flex h-[100svh] max-h-[100svh] min-h-[100svh] flex-col overflow-x-hidden overflow-y-hidden scroll-mt-0 pt-24"
      >
        {/* Video + effects: full viewport behind header + hero + stats */}
        <div className="landing-hero-video-wrap" aria-hidden>
          <video
            className="landing-hero-video"
            src={heroBgVideo}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
          <div className="landing-hero-video-scrim landing-grid-bg" />
          <motion.div
            className="pointer-events-none absolute -left-40 top-1/4 z-[1] h-[500px] w-[500px] rounded-full bg-[#2d7dd2]/20 blur-[100px]"
            animate={{ opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <div className="landing-hero-orb--video landing-hero-orb landing-hero-orb--1" />
          <div className="landing-hero-orb--video landing-hero-orb landing-hero-orb--2" />
        </div>

        <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto grid min-h-0 w-full max-w-[1280px] flex-1 grid-cols-1 content-center gap-12 overflow-y-auto overflow-x-hidden px-5 py-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:gap-12 lg:px-10 lg:py-8"
          >
            <motion.div className="max-w-xl lg:max-w-none">
            <h1 className="landing-hero-title mt-2 text-[2rem] font-extrabold leading-[1.1] tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem] xl:text-[3rem]">
              <span className="text-slate-50">Engineering Intelligence for </span>
              <span className="landing-hero-gradient-word">Better Project Outcomes</span>
            </h1>
            <p className="landing-hero-tagline mt-5 max-w-xl text-pretty sm:mt-6">
              Transforming EPC Project Execution Through Intelligence.
            </p>
            <p className="landing-hero-lead mt-4 text-pretty sm:mt-5">
              Modern engineering and capital projects generate enormous volumes of technical
              documents, data, and operational knowledge. Yet, critical decisions are often made
              using fragmented information. Petrolenz, the EPC Intelligence Platform developed by
              Petrokens, provides an integrated intelligence layer that transforms this information
              into actionable insights. It enables organizations to improve quality, reduce risk,
              accelerate delivery, and enhance performance. Purpose-built for EPC contractors,
              engineering consultants, and owner operators.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="mailto:info@petrolenz.com?subject=Petrolenz%20Demonstration%20Request"
                className="landing-cta-gradient inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:gap-2.5"
              >
                Request Petrolenz Demonstration
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
              </a>
              <Link
                to={MARKETING_PAGES.platform}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                Explore Platform
                <ChevronRight className="h-4 w-4 opacity-70" />
              </Link>
            </div>
          </motion.div>

          {/* Intelligence Hub — single floating card */}
          <div className="landing-perspective relative mx-auto hidden w-full max-w-sm lg:mx-0 lg:mr-0 lg:block lg:max-w-[340px] lg:justify-self-end">
            <div
              ref={heroHubTilt.ref}
              onMouseMove={heroHubTilt.onMove}
              onMouseLeave={heroHubTilt.onLeave}
              className="landing-3d-card landing-hero-hub landing-hero-hub-glow rounded-2xl border border-[rgba(59,130,246,0.28)] bg-gradient-to-br from-[#1a2233]/92 to-[#151d2e]/95 p-4 shadow-2xl backdrop-blur-md sm:p-5"
            >
              <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">Intelligence Hub</h2>
                  <p className="mt-1 text-xs leading-snug text-white/45">
                    Orchestrate modules from one surface
                  </p>
                </div>
                <div className="flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                  <span className="text-[10px] font-semibold tracking-wide text-emerald-50/95">
                    3 Active syncs
                  </span>
                </div>
              </div>
              <ul className="mt-4 space-y-2">
                {intelligenceModules.slice(0, 2).map((m) => (
                  <li
                    key={m.num}
                    className="group flex cursor-default items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-2.5 transition hover:border-white/12 hover:bg-white/[0.07]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[rgba(59,130,246,0.22)] text-[#93c5fd] ring-1 ring-white/10">
                      <m.icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold leading-snug text-white">{m.title}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-white/48">{m.description}</p>
                    </div>
                    <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-white/30 transition group-hover:translate-x-0.5 group-hover:text-[#93c5fd]" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Stats strip — pinned inside same viewport as hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="landing-stats-strip relative z-10 shrink-0 backdrop-blur-md"
        >
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-px bg-white/[0.06] px-2 sm:grid-cols-2 lg:grid-cols-4 lg:px-4">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.label}
                  className="landing-stats-cell flex flex-col gap-2 bg-transparent px-3 py-3.5 sm:px-4 sm:py-4 lg:px-5 lg:py-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="landing-stats-value text-2xl sm:text-3xl lg:text-[2rem]">{s.value}</p>
                    <div className="landing-stat-icon-wrap flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10">
                      <Icon className="h-4 w-4 text-[#b8e0ff] sm:h-[18px] sm:w-[18px]" aria-hidden />
                    </div>
                  </div>
                  <p className="text-[9px] font-bold uppercase leading-tight tracking-[0.12em] text-white sm:text-[10px]">
                    {s.label}
                  </p>
                  <p className="text-[10px] leading-snug text-white/45 sm:text-[11px] sm:leading-relaxed">
                    {s.description}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.div>
        </div>
      </section>
  );
}
