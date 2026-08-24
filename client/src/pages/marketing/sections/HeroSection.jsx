import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronRight } from 'lucide-react';
import heroBgVideo from '@/assets/bg.mkv?url';
import { MARKETING_PAGES } from '../config';
import { stats } from '../data';
import { useDemoRequest } from '../context/DemoRequestContext';

export function HeroSection() {
  const { openDemoRequest } = useDemoRequest();

  return (<section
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
            className="mx-auto grid min-h-0 w-full max-w-[1280px] flex-1 grid-cols-1 content-center gap-12 overflow-y-auto overflow-x-hidden px-5 py-6 lg:items-center lg:gap-12 lg:px-10 lg:py-8"
          >
            <motion.div className="max-w-xl lg:max-w-none">
            <h1 className="landing-hero-title mt-2 text-[2rem] font-extrabold leading-[1.1] tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem] xl:text-[3rem]">
              <span className="text-slate-50">Engineering Intelligence for </span>
              <span className="landing-hero-gradient-word">Better Project Outcomes</span>
            </h1>
            <p className="landing-hero-tagline mt-4 max-w-xl text-pretty sm:mt-5">
              Transforming EPC Project Execution Through Intelligence.
            </p>
            <p className="landing-hero-lead mt-3 text-pretty sm:mt-4">
              Capital projects drown in documents and data, yet decisions still rely on fragmented
              information. Petrolenz, the EPC Intelligence Platform, turns that into
              actionable insight so EPC contractors, consultants, and owner-operators improve
              quality, cut risk, and accelerate delivery.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openDemoRequest('hero-cta')}
                className="landing-cta-gradient inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:gap-2.5"
              >
                Request Petrolenz Demonstration
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
              </button>              <Link
                to={MARKETING_PAGES.platform}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                Explore Platform
                <ChevronRight className="h-4 w-4 opacity-70" />
              </Link>
            </div>
          </motion.div>
        </motion.div>

        {/* Stats strip: pinned inside same viewport as hero */}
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
