import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pagesDir = path.join(__dirname, '../src/pages');
const src = fs.readFileSync(path.join(pagesDir, 'Landing.jsx'), 'utf8');
const lines = src.split('\n');

const dataBlock = lines.slice(36, 399).join('\n');
const dataImports = `import {
  BarChart3,
  Brain,
  Briefcase,
  CheckCircle2,
  Cloud,
  FileSearch,
  GitBranch,
  HardHat,
  Layers,
  Lightbulb,
  Link2,
  Network,
  Settings2,
  Shield,
  Sparkles,
  TrendingUp,
  Workflow,
  Users,
} from 'lucide-react';
import qaAcPreview from '@/assets/qa-ac.png';
import tbeTqPreview from '@/assets/tb-tq.png';

`;

const marketingDir = path.join(pagesDir, 'marketing');
const sectionsDir = path.join(marketingDir, 'sections');
fs.mkdirSync(sectionsDir, { recursive: true });

fs.writeFileSync(
  path.join(marketingDir, 'data.js'),
  dataImports + dataBlock.replace(/^const /gm, 'export const ')
);

const sections = {
  HeroSection: [1073, 1215],
  ResourcesSection: [1220, 1257],
  PlatformSection: [1262, 1503],
  SolutionsModulesSection: [1508, 1651],
  EcosystemSection: [1656, 1671],
  IndustriesSection: [1676, 1705],
  TechnologySection: [1710, 1840],
  ImpactSection: [1845, 1914],
  WhySection: [1919, 1996],
  AboutSection: [2001, 2039],
  ContactSection: [2044, 2077],
};

const sectionImports = `import { Link } from 'react-router-dom';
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

`;

for (const [name, [start, end]] of Object.entries(sections)) {
  let body = lines.slice(start - 1, end).join('\n').trim();
  body = body.replace(/^\{isHome \? \(\s*/, '');
  body = body.replace(/^\{page === '[^']+' \? \(\s*/, '');
  body = body.replace(/\s*\) : null\}$/, '');

  const content = `${sectionImports}
export function ${name}() {
  return (
${body}
  );
}
`;
  fs.writeFileSync(path.join(sectionsDir, `${name}.jsx`), content);
}

console.log('Extracted', Object.keys(sections).length, 'sections');
