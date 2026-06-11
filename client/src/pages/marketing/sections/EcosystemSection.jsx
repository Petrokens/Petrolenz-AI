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


export function EcosystemSection() {
  return (
<section className="landing-ecosystem-section scroll-mt-28 py-20 sm:py-28">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Intelligence framework</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              The Petrolenz Intelligence Framework
            </h2>
            <p className="mt-5 text-base text-slate-600 sm:text-lg">
              Five interconnected intelligence domains supporting the complete project lifecycle—from
              engineering and procurement through construction, project performance, and decisions.
            </p>
          </motion.div>

          <EcosystemExplorer />
        </div>
      </section>
  );
}
