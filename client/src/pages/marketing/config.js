export const MARKETING_PAGES = {
  home: '/',
  platform: '/platform',
  solutions: '/solutions',
  industries: '/industries',
  whyPetrolenz: '/why-petrolenz',
  technology: '/technology',
  resources: '/resources',
  caseStudies: '/resources/case-studies',
  aboutUs: '/about-us',
  contactUs: '/contact-us',
  termsAndConditions: '/terms-and-conditions',
  privacyPolicy: '/privacy-policy',
  disclaimer: '/disclaimer',
  legalSecurity: '/legal-and-security',
};

export const navLinks = [
  {
    to: MARKETING_PAGES.platform,
    label: 'Platform',
    subtitle: 'Connecting Engineering Knowledge, Project Information, and Decision Intelligence',
    accent: '#2563eb',
  },
  {
    to: MARKETING_PAGES.solutions,
    label: 'Solutions',
    subtitle: 'Intelligent Solutions for Engineering, Procurement, and Construction',
    accent: '#3b82f6',
  },
  {
    to: MARKETING_PAGES.industries,
    label: 'Industries',
    subtitle: 'Purpose-Built for Engineering-Intensive Industries',
    accent: '#d97706',
  },
  {
    to: MARKETING_PAGES.whyPetrolenz,
    label: 'Why Petrolenz',
    subtitle: 'From Project Information to Business Performance',
    accent: '#7c3aed',
  },
  {
    to: MARKETING_PAGES.technology,
    label: 'Technology',
    subtitle: 'Enterprise Technology Built for Project Intelligence',
    accent: '#4f46e5',
  },
  {
    to: MARKETING_PAGES.resources,
    label: 'Resources',
    subtitle: 'Insights and Knowledge for the Future of Project Delivery',
    accent: '#0891b2',
    children: [
      { to: MARKETING_PAGES.resources, label: 'All resources' },
      { to: MARKETING_PAGES.caseStudies, label: 'Case studies' },
    ],
  },
  {
    to: MARKETING_PAGES.aboutUs,
    label: 'About us',
    subtitle: 'Empowering the Future of Engineering and Project Execution',
    accent: '#0b4d99',
  },
  {
    to: MARKETING_PAGES.contactUs,
    label: 'Contact us',
    subtitle: "Let's Discuss Your Engineering and Project Intelligence Journey",
    accent: '#059669',
  },
];

export const FOOTER_WORKSPACES = [
  { label: 'QA / QC', description: 'Deliverable quality', to: '/login' },
  { label: 'TBE / TQ', description: 'Bid evaluation desk', to: '/login' },
];

export const FOOTER_LEGAL_LINKS = [
  { to: MARKETING_PAGES.termsAndConditions, label: 'Terms & Conditions' },
  { to: MARKETING_PAGES.privacyPolicy, label: 'Privacy Policy' },
  { to: MARKETING_PAGES.disclaimer, label: 'Disclaimer' },
  { to: MARKETING_PAGES.legalSecurity, label: 'Legal & Security' },
  { to: MARKETING_PAGES.contactUs, label: 'Contact' },
];
