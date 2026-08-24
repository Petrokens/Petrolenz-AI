import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CalendarClock,
  ChevronRight,
  Globe2,
  Handshake,
  Headphones,
  Mail,
  MapPin,
  PlayCircle,
  Send,
  Users,
} from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { INDUSTRIES_SERVED } from '../data';

const AREAS_OF_INTEREST = [
  'Engineering Quality',
  'Procurement',
  'Project Controls',
  'Enterprise Knowledge Intelligence',
  'Engineering Excellence',
  'Digital Transformation',
  'Risk Management',
  'Technology Strategy',
  'Platform Support & Implementation',
  'Training & Enablement',
  'Partnership Inquiry',
  'Other',
];

const GLOBAL_REGIONS = [
  'Middle East',
  'Asia Pacific',
  'Europe',
  'Africa',
  'North America',
  'South America',
];

const PARTNER_TYPES = [
  'EPC Contractors',
  'Technology Providers',
  'System Integrators',
  'Owner Operators',
  'Research Organizations',
];

const INITIAL_FORM = {
  name: '',
  company: '',
  designation: '',
  email: '',
  phone: '',
  country: '',
  industry: '',
  interest: '',
  message: '',
};

const CONTACT_CHANNELS = [
  {
    icon: PlayCircle,
    title: 'Request Petrolenz Demo',
    description: 'Tailored walkthrough for your industry and objectives.',
    href: 'mailto:info@petrolenz.com?subject=Petrolenz%20Demonstration%20Request',
    accent: '#059669',
  },
  {
    icon: CalendarClock,
    title: 'Schedule Consultation',
    description: 'Strategic discussion with Petrolenz product specialists.',
    href: 'mailto:info@petrolenz.com?subject=Schedule%20a%20Consultation',
    accent: '#0b4d99',
  },
  {
    icon: Mail,
    title: 'Email Petrolenz',
    description: 'info@petrolenz.com',
    href: 'mailto:info@petrolenz.com',
    accent: '#0891b2',
  },
];

function ContactHeroChannel({ icon: Icon, title, description, href, accent, delay = 0 }) {
  return (
    <motion.a
      href={href}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="landing-contact-channel group flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_12px_32px_-20px_rgba(15,23,42,0.12)] sm:p-5"
    >
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
        style={{ backgroundColor: `${accent}12`, color: accent }}
      >
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-slate-900">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">{description}</span>
      </span>
      <ChevronRight
        className="h-4 w-4 shrink-0 text-slate-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-slate-500"
        aria-hidden
      />
    </motion.a>
  );
}

function EngagementCard({ icon: Icon, title, description, topics, cta, href, accent }) {
  return (
    <motion.article
      {...fadeUp}
      className="landing-contact-engagement-card group flex h-full flex-col rounded-[1.35rem] border border-slate-200/90 bg-white p-7 shadow-[0_20px_48px_-28px_rgba(15,23,42,0.1)] sm:p-8"
    >
      <div
        className="landing-contact-engagement-icon flex h-12 w-12 items-center justify-center rounded-xl"
        style={{ backgroundColor: `${accent}14`, color: accent }}
      >
        <Icon className="h-6 w-6" aria-hidden />
      </div>
      <h3 className="mt-5 text-xl font-bold tracking-tight text-slate-900">{title}</h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600 sm:text-base">{description}</p>
      {topics?.length ? (
        <ul className="mt-5 flex flex-wrap gap-2">
          {topics.map((topic) => (
            <li
              key={topic}
              className="rounded-full border border-slate-200/90 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600"
            >
              {topic}
            </li>
          ))}
        </ul>
      ) : null}
      <a
        href={href}
        className="landing-footer-cta-btn mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
      >
        {cta}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </a>
    </motion.article>
  );
}

export function ContactSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(false);

  const updateField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const body = [
      `Name: ${form.name}`,
      `Company: ${form.company}`,
      `Designation: ${form.designation}`,
      `Email: ${form.email}`,
      `Phone: ${form.phone}`,
      `Country: ${form.country}`,
      `Industry: ${form.industry}`,
      `Area of Interest: ${form.interest}`,
      '',
      'Message:',
      form.message,
    ].join('\n');

    const mailto = `mailto:info@petrolenz.com?subject=${encodeURIComponent('Petrolenz Contact Request')}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    setSubmitted(true);
  };

  return (
    <>
      {/* Hero — light split layout (distinct from dark-panel heroes on other pages) */}
      <section className="landing-contact-hero scroll-mt-28 pt-28 pb-12 sm:pb-16 lg:pb-20">
        <div className="landing-contact-hero__mesh" aria-hidden />
        <div className="relative mx-auto w-full px-5 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14 xl:gap-16">
            <motion.div {...fadeUp} className="text-center lg:text-left">
              <SectionLabel tone="hero">Contact us</SectionLabel>
              <h1 className="mt-5 text-[1.75rem] font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]">
                Let&apos;s Discuss Your{' '}
                <span className="landing-contact-hero-accent">Engineering and Project Intelligence</span>{' '}
                Journey
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
                Whether evaluating Petrolenz or seeking productivity improvements, our Petrolenz
                product specialists are ready to help EPC contractors, consultants, and industrial
                enterprises worldwide.
              </p>

              <ul className="mt-8 inline-flex flex-col gap-3 text-left sm:gap-3.5">
                <li className="landing-contact-hero-fact flex items-center gap-3 text-sm text-slate-600">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#059669]/10 text-[#059669]">
                    <MapPin className="h-4 w-4" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-semibold text-slate-800">Product</span>
                    Petrolenz Product
                  </span>
                </li>
                <li className="landing-contact-hero-fact flex items-center gap-3 text-sm text-slate-600">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0b4d99]/10 text-[#0b4d99]">
                    <Globe2 className="h-4 w-4" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-semibold text-slate-800">Global coverage</span>
                    Middle East · Asia Pacific · Europe · Africa · Americas
                  </span>
                </li>
              </ul>
            </motion.div>

            <div className="landing-contact-hero-panel relative">
              <div className="landing-contact-hero-panel__accent" aria-hidden />
              <div className="relative space-y-3 sm:space-y-4">
                <p className="mb-1 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 lg:text-left">
                  Choose how to connect
                </p>
                {CONTACT_CHANNELS.map((channel, i) => (
                  <ContactHeroChannel key={channel.title} {...channel} delay={0.08 + i * 0.07} />
                ))}
              </div>
            </div>
          </div>

          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.15 }}
            className="landing-contact-hero-strip mt-10 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3.5 shadow-sm backdrop-blur-sm sm:gap-3 sm:px-6"
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Regions served
            </span>
            <span className="hidden h-4 w-px bg-slate-200 sm:inline" aria-hidden />
            {GLOBAL_REGIONS.map((region) => (
              <span
                key={region}
                className="rounded-full border border-slate-200/90 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600"
              >
                {region}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Engagement options */}
      <section className="scroll-mt-28 bg-white py-16 sm:py-20">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 xl:px-16">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>How we can help</SectionLabel>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Speak with Petrolenz specialists
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Choose the engagement path that best fits your objectives—from a tailored platform
              demonstration to strategic consultation with our experts.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2 lg:gap-8">
            <EngagementCard
              icon={PlayCircle}
              accent="#059669"
              title="Request a Petrolenz Demonstration"
              description="Experience the platform tailored to your industry and business objectives."
              topics={[
                'Engineering Quality',
                'Procurement',
                'Project Controls',
                'Enterprise Knowledge Intelligence',
              ]}
              cta="Request Petrolenz Demo"
              href="mailto:info@petrolenz.com?subject=Petrolenz%20Demonstration%20Request"
            />
            <EngagementCard
              icon={Users}
              accent="#0b4d99"
              title="Schedule a Consultation"
              description="Our Petrolenz product specialists work closely with leaders to understand current challenges and identify opportunities."
              topics={[
                'Engineering Excellence',
                'Digital Transformation',
                'Risk Management',
                'Technology Strategy',
              ]}
              cta="Schedule Consultation"
              href="mailto:info@petrolenz.com?subject=Schedule%20a%20Consultation"
            />
          </div>
        </div>
      </section>

      {/* Contact form */}
      <section className="scroll-mt-28 bg-[#f4f7fc] py-16 sm:py-20">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-14">
            <motion.div {...fadeUp}>
              <SectionLabel>Contact form</SectionLabel>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Submit your request
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Share your details and our team will respond with the right Petrolenz product
                specialist for your industry, region, and area of interest.
              </p>
              <ul className="mt-8 space-y-4">
                <li className="flex items-start gap-3 text-sm text-slate-600">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" aria-hidden />
                  <span>
                    <span className="font-semibold text-slate-800">Email:</span>{' '}
                    <a href="mailto:info@petrolenz.com" className="font-medium underline">
                      info@petrolenz.com
                    </a>
                  </span>
                </li>
                <li className="flex items-start gap-3 text-sm text-slate-600">
                  <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" aria-hidden />
                  <span>
                    <span className="font-semibold text-slate-800">Website:</span>{' '}
                    <a
                      href="https://www.petrolenz.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium underline"
                    >
                      www.petrolenz.com
                    </a>
                  </span>
                </li>
                <li className="flex items-start gap-3 text-sm text-slate-600">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" aria-hidden />
                  <span>
                    <span className="font-semibold text-slate-800">Product:</span> Petrolenz Product
                  </span>
                </li>
              </ul>
            </motion.div>

            <motion.form
              {...fadeUp}
              onSubmit={handleSubmit}
              className="landing-contact-form rounded-[1.35rem] border border-slate-200/90 bg-white p-6 shadow-[0_28px_64px_-32px_rgba(15,23,42,0.12)] sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="landing-contact-field sm:col-span-1">
                  <span>Name</span>
                  <input
                    type="text"
                    name="name"
                    required
                    value={form.name}
                    onChange={updateField('name')}
                    placeholder="Your full name"
                    autoComplete="name"
                  />
                </label>
                <label className="landing-contact-field sm:col-span-1">
                  <span>Company</span>
                  <input
                    type="text"
                    name="company"
                    required
                    value={form.company}
                    onChange={updateField('company')}
                    placeholder="Organization name"
                    autoComplete="organization"
                  />
                </label>
                <label className="landing-contact-field sm:col-span-1">
                  <span>Designation</span>
                  <input
                    type="text"
                    name="designation"
                    value={form.designation}
                    onChange={updateField('designation')}
                    placeholder="Your role or title"
                    autoComplete="organization-title"
                  />
                </label>
                <label className="landing-contact-field sm:col-span-1">
                  <span>Email address</span>
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={updateField('email')}
                    placeholder="you@company.com"
                    autoComplete="email"
                  />
                </label>
                <label className="landing-contact-field sm:col-span-1">
                  <span>Phone number</span>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={updateField('phone')}
                    placeholder="+1 234 567 8900"
                    autoComplete="tel"
                  />
                </label>
                <label className="landing-contact-field sm:col-span-1">
                  <span>Country</span>
                  <input
                    type="text"
                    name="country"
                    value={form.country}
                    onChange={updateField('country')}
                    placeholder="Your country"
                    autoComplete="country-name"
                  />
                </label>
                <label className="landing-contact-field sm:col-span-1">
                  <span>Industry</span>
                  <select
                    name="industry"
                    value={form.industry}
                    onChange={updateField('industry')}
                    className={form.industry ? '' : 'landing-contact-select-placeholder'}
                  >
                    <option value="">Select industry</option>
                    {INDUSTRIES_SERVED.map((industry) => (
                      <option key={industry} value={industry}>
                        {industry}
                      </option>
                    ))}
                    <option value="Other">Other</option>
                  </select>
                </label>
                <label className="landing-contact-field sm:col-span-1">
                  <span>Area of interest</span>
                  <select
                    name="interest"
                    value={form.interest}
                    onChange={updateField('interest')}
                    className={form.interest ? '' : 'landing-contact-select-placeholder'}
                  >
                    <option value="">Select area of interest</option>
                    {AREAS_OF_INTEREST.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="landing-contact-field sm:col-span-2">
                  <span>Message</span>
                  <textarea
                    name="message"
                    rows={4}
                    value={form.message}
                    onChange={updateField('message')}
                    placeholder="Tell us about your project, challenges, or objectives..."
                  />
                </label>
              </div>

              <button
                type="submit"
                className="landing-footer-cta-btn mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5 sm:w-auto"
              >
                Submit Request
                <Send className="h-4 w-4" aria-hidden />
              </button>

              {submitted ? (
                <p className="mt-4 text-sm font-medium text-[#059669]" role="status">
                  Your email client should open with your request. If it does not, email us at{' '}
                  <a href="mailto:info@petrolenz.com" className="underline">
                    info@petrolenz.com
                  </a>
                  .
                </p>
              ) : null}
            </motion.form>
          </div>
        </div>
      </section>

      {/* Regional support */}
      <section className="scroll-mt-28 bg-white py-16 sm:py-20">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 xl:px-16">
          <motion.div
            {...fadeUp}
            className="landing-about-global relative overflow-hidden rounded-[1.35rem] border border-[#222a3b]/60"
          >
            <div className="landing-why-panel__bg" aria-hidden />
            <div className="landing-why-panel__grid" aria-hidden />

            <div className="relative p-8 sm:p-10 lg:p-12">
              <div className="mx-auto max-w-3xl text-center">
                <SectionLabel dark>Regional support</SectionLabel>
                <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Global coverage, local expertise
                </h2>
                <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300">
                  Petrolenz Product supports organizations worldwide with platform expertise,
                  implementation guidance, and engineering intelligence consulting.
                </p>
              </div>

              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                <div className="landing-contact-info-tile rounded-2xl border border-white/10 bg-white/[0.06] p-5 text-center backdrop-blur-sm">
                  <MapPin className="mx-auto h-5 w-5 text-[#93c5fd]" aria-hidden />
                  <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#93c5fd]">
                    Product
                  </p>
                  <p className="mt-2 text-sm font-medium text-white">Petrolenz Product</p>
                </div>
                <div className="landing-contact-info-tile rounded-2xl border border-white/10 bg-white/[0.06] p-5 text-center backdrop-blur-sm">
                  <Globe2 className="mx-auto h-5 w-5 text-[#93c5fd]" aria-hidden />
                  <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#93c5fd]">
                    Platform website
                  </p>
                  <a
                    href="https://www.petrolenz.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-sm font-medium text-white underline decoration-white/30 underline-offset-2 hover:decoration-white"
                  >
                    www.petrolenz.com
                  </a>
                </div>
                <div className="landing-contact-info-tile rounded-2xl border border-white/10 bg-white/[0.06] p-5 text-center backdrop-blur-sm sm:col-span-1">
                  <Building2 className="mx-auto h-5 w-5 text-[#93c5fd]" aria-hidden />
                  <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#93c5fd]">
                    Global coverage
                  </p>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-slate-200">
                    Middle East · Asia Pacific · Europe · Africa · North America · South America
                  </p>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
                {GLOBAL_REGIONS.map((region) => (
                  <span
                    key={region}
                    className="landing-about-discipline-chip inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-sm font-medium text-slate-200 backdrop-blur-sm"
                  >
                    <Globe2 className="h-3.5 w-3.5 text-[#93c5fd]" aria-hidden />
                    {region}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Customer support & partnerships */}
      <section className="scroll-mt-28 bg-[#f4f7fc] py-16 sm:py-20">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid gap-8 lg:grid-cols-2">
            <motion.div
              {...fadeUp}
              className="landing-contact-support-card rounded-[1.35rem] border border-slate-200/90 bg-white p-7 sm:p-8"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#059669]/10 text-[#059669]">
                <Headphones className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="mt-5 text-xl font-bold tracking-tight text-slate-900">
                Customer support
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Petrolenz Product provides comprehensive support, including platform support,
                technical assistance, implementation, and training.
              </p>
              <a
                href="mailto:info@petrolenz.com?subject=Petrolenz%20Support%20Request"
                className="landing-footer-cta-secondary mt-6 inline-flex items-center gap-2 rounded-xl border bg-slate-50 px-5 py-3 text-sm font-semibold transition hover:gap-2.5"
              >
                Contact Support
                <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
              </a>
            </motion.div>

            <motion.div
              {...fadeUp}
              className="landing-contact-support-card rounded-[1.35rem] border border-slate-200/90 bg-white p-7 sm:p-8"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0b4d99]/10 text-[#0b4d99]">
                <Handshake className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="mt-5 text-xl font-bold tracking-tight text-slate-900">
                Partnerships
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                We welcome collaborations with organizations across the engineering and technology
                ecosystem.
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {PARTNER_TYPES.map((type) => (
                  <li
                    key={type}
                    className="rounded-full border border-slate-200/90 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600"
                  >
                    {type}
                  </li>
                ))}
              </ul>
              <a
                href="mailto:info@petrolenz.com?subject=Partnership%20Inquiry"
                className="landing-footer-cta-secondary mt-6 inline-flex items-center gap-2 rounded-xl border bg-slate-50 px-5 py-3 text-sm font-semibold transition hover:gap-2.5"
              >
                Contact Petrolenz Sales
                <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Start the conversation */}
      <section className="scroll-mt-28 pb-16 sm:pb-24">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 xl:px-16">
          <motion.div
            {...fadeUp}
            className="landing-about-cta rounded-[1.35rem] border border-slate-200/90 bg-gradient-to-br from-slate-50 to-blue-50/50 p-8 text-center shadow-[0_28px_64px_-32px_rgba(15,23,42,0.12)] sm:p-10 lg:p-12"
          >
            <SectionLabel>Start the conversation</SectionLabel>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Transform information into intelligence
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              The future of project delivery belongs to organizations that transform information into
              intelligence. Let Petrolenz show you how the platform can help.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-600">
              <span>
                <span className="font-semibold text-slate-800">Email:</span>{' '}
                <a href="mailto:info@petrolenz.com" className="font-medium underline">
                  info@petrolenz.com
                </a>
              </span>
              <span className="hidden h-4 w-px bg-slate-300 sm:inline" aria-hidden />
              <span>
                <span className="font-semibold text-slate-800">Website:</span>{' '}
                <a
                  href="https://www.petrolenz.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline"
                >
                  www.petrolenz.com
                </a>
              </span>
              <span className="hidden h-4 w-px bg-slate-300 sm:inline" aria-hidden />
              <span>
                <span className="font-semibold text-slate-800">Product:</span> Petrolenz Product
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="mailto:info@petrolenz.com?subject=Petrolenz%20Demonstration%20Request"
                className="landing-footer-cta-btn inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
              >
                Request Petrolenz Demo
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
              <a
                href="mailto:info@petrolenz.com?subject=Schedule%20a%20Consultation"
                className="landing-footer-cta-secondary inline-flex items-center gap-2 rounded-xl border bg-white px-5 py-3.5 text-sm font-semibold transition hover:gap-2.5"
              >
                Schedule Consultation
                <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
              </a>
              <a
                href="mailto:info@petrolenz.com?subject=Sales%20Inquiry"
                className="landing-footer-cta-secondary inline-flex items-center gap-2 rounded-xl border bg-white px-5 py-3.5 text-sm font-semibold transition hover:gap-2.5"
              >
                Contact Petrolenz Sales
                <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
              </a>
              <a
                href="mailto:info@petrolenz.com?subject=Petrolenz%20Support%20Request"
                className="landing-footer-cta-secondary inline-flex items-center gap-2 rounded-xl border bg-white px-5 py-3.5 text-sm font-semibold transition hover:gap-2.5"
              >
                Contact Support
                <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
