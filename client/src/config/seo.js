import { caseStudies, CASE_STUDY_SLUGS } from '@/pages/marketing/caseStudiesData';
import { MARKETING_PAGES } from '@/pages/marketing/config';
import { resolveDashboardSeo } from '@/config/dashboardSeo';

/** Production site origin for canonical URLs, sitemap, and Open Graph. */
export const SITE_ORIGIN = 'https://petrolenz-ai.onrender.com';

export const SITE = {
  name: 'Petrolenz AI',
  legalName: 'Petrolenz',
  tagline: 'AI-Powered EPC Project Intelligence Platform',
  defaultTitle: 'Petrolenz AI | EPC Engineering, Procurement & Construction Intelligence',
  defaultDescription:
    'Petrolenz AI delivers intelligent QA/QC, technical bid evaluation (TBE/TQ), cross-document intelligence, constructability review, revision impact, and project risk solutions for oil & gas, petrochemical, refinery, and energy EPC projects.',
  defaultKeywords: [
    'Petrolenz',
    'EPC software',
    'engineering procurement construction',
    'EPC project delivery',
    'oil and gas engineering',
    'petrochemical EPC',
    'refinery engineering',
    'QA QC automation',
    'technical bid evaluation',
    'TBE TQ',
    'deliverable quality intelligence',
    'engineering document review',
    'project intelligence',
    'AI engineering platform',
    'cross document intelligence',
    'constructability review',
    'revision impact analysis',
    'project risk intelligence',
    'detailed engineering',
    'FEED engineering',
    'HMEL',
    'energy infrastructure',
  ].join(', '),
  locale: 'en_US',
  twitterHandle: '@Petrolenz',
  contactEmail: 'info@petrolenz.com',
  ogImagePath: '/logo.png',
};


function buildCaseStudySeo(study) {
  const title = `${study.title} | Petrolenz AI EPC Case Study`;
  const description = `${study.purpose} ${study.marketingQuote || ''}`.replace(/\s+/g, ' ').trim();
  return {
    title,
    description: description.slice(0, 320),
    keywords: [
      'Petrolenz case study',
      study.moduleKind,
      study.title,
      'EPC project',
      'engineering automation',
      study.projectMeta?.client,
      study.projectMeta?.project,
    ]
      .filter(Boolean)
      .join(', '),
    path: `${MARKETING_PAGES.caseStudies}/${study.slug}`,
    ogType: 'article',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: study.title,
      description,
      author: { '@type': 'Organization', name: SITE.name },
      publisher: organizationJsonLd(),
      about: study.moduleKind,
    },
  };
}

function organizationJsonLd() {
  return {
    '@type': 'Organization',
    name: SITE.name,
    legalName: SITE.legalName,
    url: SITE_ORIGIN,
    logo: `${SITE_ORIGIN}${SITE.ogImagePath}`,
    email: SITE.contactEmail,
    description: SITE.defaultDescription,
    knowsAbout: [
      'Engineering Procurement and Construction',
      'Oil and Gas',
      'Petrochemical',
      'Quality Assurance',
      'Technical Bid Evaluation',
      'Project Risk Management',
      'Artificial Intelligence',
    ],
  };
}

export function getOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    ...organizationJsonLd(),
  };
}

export function getWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: SITE_ORIGIN,
    description: SITE.defaultDescription,
    publisher: organizationJsonLd(),
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_ORIGIN}/resources?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function getSoftwareApplicationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE.name,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    description:
      'AI-powered EPC project intelligence platform for QA/QC, TBE/TQ, cross-document analysis, constructability, revision impact, and project risk.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    provider: organizationJsonLd(),
  };
}

const STATIC_PAGES = {
  [MARKETING_PAGES.home]: {
    title: 'Petrolenz AI | Engineering Intelligence for Better EPC Project Outcomes',
    description:
      'Transform EPC project execution with Petrolenz — the EPC intelligence product. Turn fragmented engineering documents and project data into actionable insights to improve quality, reduce risk, and accelerate delivery.',
    keywords: `${SITE.defaultKeywords}, engineering intelligence, better project outcomes, EPC execution`,
    path: '/',
    ogType: 'website',
  },
  [MARKETING_PAGES.platform]: {
    title: 'Platform | Connecting Engineering Knowledge & Decision Intelligence',
    description:
      'Petrolenz connects engineering knowledge, project information, and decision intelligence across the EPC lifecycle. Cloud, hybrid, and on-premise deployment with enterprise security and role-based access.',
    keywords:
      'EPC platform, engineering knowledge management, project decision intelligence, Petrolenz platform, engineering data layer',
    path: MARKETING_PAGES.platform,
  },
  [MARKETING_PAGES.solutions]: {
    title: 'Solutions | DQI, CDI, TEI, CRI, RII, PCI, PRI & EPC Intelligence Modules',
    description:
      'Specialized intelligence for every stage of project execution — DQI, CDI, EDI, TEI, RII, CRI, PRI, and PCI modules that improve engineering quality, procurement confidence, construction readiness, and project controls.',
    keywords:
      'EPC solutions, DQI, CDI, EDI, TEI, TBE, TQ, RII, CRI, PRI, PCI, deliverable quality, constructability review',
    path: MARKETING_PAGES.solutions,
  },
  [MARKETING_PAGES.industries]: {
    title: 'Industries | Purpose-Built for Engineering-Intensive EPC Sectors',
    description:
      'Petrolenz is purpose-built for oil & gas, petrochemical, refining, LNG, power, renewables, and industrial capital projects — improving quality, reducing risk, and accelerating delivery across the asset lifecycle.',
    keywords:
      'oil and gas EPC, petrochemical engineering, refinery projects, LNG EPC, offshore engineering, energy infrastructure',
    path: MARKETING_PAGES.industries,
  },
  [MARKETING_PAGES.whyPetrolenz]: {
    title: 'Why Petrolenz | From Project Information to Business Performance',
    description:
      'See measurable EPC outcomes with Petrolenz: 40–70% less review effort, 50–80% faster bid evaluation, 20–40% less construction rework, and 20–50% productivity gains across engineering and project delivery.',
    keywords:
      'why Petrolenz, EPC ROI, engineering productivity, project delivery excellence, measurable outcomes',
    path: MARKETING_PAGES.whyPetrolenz,
  },
  [MARKETING_PAGES.technology]: {
    title: 'Technology | Enterprise Technology Built for Project Intelligence',
    description:
      'Enterprise architecture for EPC project intelligence — data acquisition, engineering intelligence, project analytics, document understanding, knowledge management, and secure cloud or on-premise deployment.',
    keywords:
      'EPC AI technology, engineering NLP, document intelligence, project analytics, enterprise EPC architecture',
    path: MARKETING_PAGES.technology,
  },
  [MARKETING_PAGES.resources]: {
    title: 'Resources | Advancing Engineering & Project Excellence Through Knowledge',
    description:
      'The Petrolenz Resource Center offers white papers, case studies, industry insights, webinars, and best practices for engineering quality, procurement, and digital project delivery.',
    keywords:
      'EPC resources, engineering white papers, project intelligence guides, Petrolenz resources, industry insights',
    path: MARKETING_PAGES.resources,
  },
  [MARKETING_PAGES.caseStudies]: {
    title: 'Case Studies | Engineering Intelligence for Real EPC Projects',
    description:
      'Real-world Petrolenz deployments across oil & gas, refining, offshore, and industrial EPC programs — from deliverable quality and technical evaluation to constructability, revision impact, and project risk.',
    keywords:
      'EPC case studies, engineering case study, HMEL DQI, Petrolenz results, project intelligence outcomes',
    path: MARKETING_PAGES.caseStudies,
  },
  [MARKETING_PAGES.aboutUs]: {
    title: 'About Us | Empowering Engineering & Project Execution',
    description:
      'Petrolenz is an AI-powered EPC intelligence product that helps contractors, consultants, and owner operators make better decisions through integrated project intelligence.',
    keywords:
      'about Petrolenz, Petrolenz AI product, EPC engineering team, project intelligence leadership',
    path: MARKETING_PAGES.aboutUs,
  },
  [MARKETING_PAGES.contactUs]: {
    title: 'Contact Us | Discuss Your Engineering & Project Intelligence Journey',
    description:
      'Contact the Petrolenz team to evaluate the platform, request a demo, or explore productivity improvements for your EPC engineering, procurement, and construction programs worldwide.',
    keywords:
      'contact Petrolenz, EPC demo request, engineering platform inquiry, Petrolenz product contact, project intelligence consultation',
    path: MARKETING_PAGES.contactUs,
  },
  [MARKETING_PAGES.termsAndConditions]: {
    title: 'Terms & Conditions | Petrolenz AI',
    description: 'Terms governing access to and use of the Petrolenz EPC Intelligence Platform and related services.',
    keywords: 'Petrolenz terms, EPC platform terms, software terms of use',
    path: MARKETING_PAGES.termsAndConditions,
  },
  [MARKETING_PAGES.privacyPolicy]: {
    title: 'Privacy Policy | Petrolenz AI',
    description: 'How Petrolenz collects, uses, stores, and protects personal and project information.',
    keywords: 'Petrolenz privacy, data protection, EPC platform privacy policy',
    path: MARKETING_PAGES.privacyPolicy,
  },
  [MARKETING_PAGES.disclaimer]: {
    title: 'Disclaimer | Petrolenz AI',
    description: 'Important limitations regarding Petrolenz platform outputs, content, and engineering decisions.',
    keywords: 'Petrolenz disclaimer, AI engineering disclaimer, platform liability',
    path: MARKETING_PAGES.disclaimer,
  },
  [MARKETING_PAGES.legalSecurity]: {
    title: 'Legal & Security | Petrolenz AI',
    description: 'Enterprise governance, compliance posture, and security practices for the Petrolenz platform.',
    keywords: 'Petrolenz security, EPC platform compliance, enterprise data protection',
    path: MARKETING_PAGES.legalSecurity,
  },
  '/login': {
    title: 'Sign In | Petrolenz AI EPC Workspace',
    description:
      'Secure sign-in to the Petrolenz AI workspace — AI-powered QA/QC, technical bid evaluation (TBE/TQ), and EPC project intelligence modules trusted by engineering professionals.',
    keywords: 'Petrolenz login, EPC workspace sign in, engineering document verification',
    path: '/login',
    robots: 'noindex, follow',
  },
  '/forgot-password': {
    title: 'Reset Password | Petrolenz AI Workspace',
    description: 'Reset your Petrolenz AI workspace password to regain access to QA/QC, TBE/TQ, and project intelligence modules.',
    path: '/forgot-password',
    robots: 'noindex, nofollow',
  },
  '/register': {
    title: 'Register | Petrolenz AI Workspace',
    description: 'Create a Petrolenz AI workspace account for EPC engineering and project intelligence modules.',
    path: '/register',
    robots: 'noindex, nofollow',
  },
  '/admin/create-user': {
    title: 'Create User | Petrolenz AI Admin',
    description: 'Administrator user provisioning for the Petrolenz AI EPC workspace.',
    path: '/admin/create-user',
    robots: 'noindex, nofollow',
  },
};

const caseStudySeoBySlug = Object.fromEntries(
  caseStudies.map((study) => [study.slug, buildCaseStudySeo(study)])
);

const DEFAULT_PAGE = {
  title: SITE.defaultTitle,
  description: SITE.defaultDescription,
  keywords: SITE.defaultKeywords,
  path: '/',
  ogType: 'website',
};

export function getPageSeo(pathname) {
  if (STATIC_PAGES[pathname]) {
    return { ...DEFAULT_PAGE, ...STATIC_PAGES[pathname] };
  }

  const caseStudyMatch = pathname.match(/^\/resources\/case-studies\/([^/]+)$/);
  if (caseStudyMatch) {
    const slug = caseStudyMatch[1];
    if (caseStudySeoBySlug[slug]) {
      return { ...DEFAULT_PAGE, ...caseStudySeoBySlug[slug] };
    }
  }

  const dashboardSeo = resolveDashboardSeo(pathname);
  if (dashboardSeo) {
    return { ...DEFAULT_PAGE, ...dashboardSeo };
  }

  return DEFAULT_PAGE;
}

export function getSitemapPaths() {
  const marketing = Object.values(STATIC_PAGES)
    .map((p) => p.path)
    .filter((p) => !p.startsWith('/login') && !p.startsWith('/forgot'));

  const caseStudyPaths = CASE_STUDY_SLUGS.map((slug) => `${MARKETING_PAGES.caseStudies}/${slug}`);

  return [...new Set([...marketing, ...caseStudyPaths])];
}

export function resolveCanonicalUrl(path = '/') {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_ORIGIN}${normalized === '/' ? '' : normalized}`;
}


