import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileStack,
  Play,
  Quote,
  TrendingUp,
  Zap,
} from 'lucide-react';
import MarketingLayout from './MarketingLayout';
import { SectionLabel } from './components/SectionLabel';
import YouTubeVideoModal from './components/YouTubeVideoModal';
import DemoVideoModal from './components/DemoVideoModal';
import { fadeUp } from './motion';
import { MARKETING_PAGES } from './config';
import { intelligenceModules, MODULE_ACCENTS } from './data';
import { caseStudies, getCaseStudyBySlug } from './caseStudiesData';
import { getDemoVideoSrc } from './demoVideos';

const previewBySlug = Object.fromEntries(
  intelligenceModules.flatMap((mod) => {
    const abbr = mod.title.match(/\(([A-Z]+)\)/)?.[1]?.toLowerCase();
    if (!abbr || !mod.previewImage) return [];
    return [[abbr, { image: mod.previewImage, alt: mod.previewAlt }]];
  }),
);

function parseCount(value) {
  const n = parseInt(String(value).replace(/,/g, ''), 10);
  return Number.isNaN(n) ? 0 : n;
}

function getHeroStats(study) {
  const stats = [];

  if (study.findings?.total) {
    stats.push({
      icon: Zap,
      label: 'Issues identified',
      value: String(study.findings.total),
    });
  }

  if (study.implementation?.deliverables?.length) {
    const total = study.implementation.deliverables.reduce(
      (sum, item) => sum + parseCount(item.count),
      0,
    );
    if (total > 0) {
      stats.push({
        icon: FileStack,
        label: 'Deliverables reviewed',
        value: `${total.toLocaleString()}+`,
      });
    }
  }

  if (study.businessImpact?.reviewEffort?.reduction) {
    stats.push({
      icon: Clock,
      label: 'Review effort saved',
      value: study.businessImpact.reviewEffort.reduction,
    });
  }

  if (study.businessImpact?.totalValue) {
    stats.push({
      icon: TrendingUp,
      label: 'Total value generated',
      value: study.businessImpact.totalValue,
    });
  }

  return stats.slice(0, 4);
}

function DetailSection({ title, children, className = '', accent, id, num }) {
  return (
    <section
      id={id}
      className={`landing-case-study-detail-section ${className}`}
      style={{ '--case-study-accent': accent.bar, '--case-study-soft': accent.soft }}
    >
      <span className="landing-case-study-detail-section__bar" aria-hidden />
      <h2 className="landing-case-study-detail-section__title">
        {num ? (
          <span className="landing-case-study-detail-section__num" aria-hidden>
            {num}
          </span>
        ) : null}
        {title}
      </h2>
      <div className="landing-case-study-detail-section__body">{children}</div>
    </section>
  );
}

function BulletList({ items, professional = false }) {
  return (
    <ul className={professional ? 'landing-case-study-detail-list' : 'space-y-2.5'}>
      {items.map((item) => (
        <li key={item} className={professional ? 'landing-case-study-detail-list__item' : 'flex items-start gap-2.5'}>
          {professional ? (
            <span className="landing-case-study-detail-list__dot" aria-hidden />
          ) : (
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
              strokeWidth={2.25}
              aria-hidden
            />
          )}
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function DataTable({ headers, rows, footer }) {
  return (
    <div className="landing-case-study-detail-table mt-4 overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[280px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            {headers.map((header) => (
              <th
                key={header}
                className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join('–')} className="border-b border-slate-100 last:border-0">
              {row.map((cell, i) => (
                <td
                  key={i}
                  className={`px-4 py-3 text-slate-700 ${i === row.length - 1 ? 'font-semibold text-slate-900' : ''}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer ? (
          <tfoot>
            <tr className="border-t border-slate-200 bg-slate-50 font-bold text-slate-900">
              {footer.map((cell, i) => (
                <td key={i} className="px-4 py-3">
                  {cell}
                </td>
              ))}
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}

function FindingsBarChart({ rows, accent }) {
  const max = Math.max(...rows.map((row) => row.count));

  return (
    <div className="landing-case-study-findings-chart space-y-3.5">
      {rows.map((row, i) => (
        <motion.div
          key={row.category}
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.04, duration: 0.4 }}
        >
          <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
            <span className="font-medium text-slate-700">{row.category}</span>
            <span className="font-bold tabular-nums text-slate-900">{row.count}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <motion.div
              className="landing-case-study-findings-chart__bar h-full rounded-full"
              style={{ backgroundColor: accent.bar }}
              initial={{ width: 0 }}
              whileInView={{ width: `${(row.count / max) * 100}%` }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 + i * 0.04, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function DeliverableGrid({ items, accent }) {
  return (
    <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
      {items.map((item, i) => (
        <motion.li
          key={item.label}
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.04, duration: 0.4 }}
          className="landing-case-study-deliverable-card flex items-center justify-between gap-4 rounded-xl px-4 py-3"
          style={{ '--case-study-accent': accent.bar, '--case-study-soft': accent.soft }}
        >
          <span className="text-sm font-medium text-slate-700">{item.label}</span>
          {item.count != null ? (
            <span
              className="text-lg font-extrabold tabular-nums tracking-tight"
              style={{ color: accent.bar }}
            >
              {item.count}
            </span>
          ) : null}
        </motion.li>
      ))}
    </ul>
  );
}

function EffortComparison({ reviewEffort, enabledLabel, accent }) {
  const conventional = parseCount(reviewEffort.conventional);
  const enabled = parseCount(reviewEffort.enabled ?? reviewEffort.dqi);
  const max = Math.max(conventional, enabled, 1);

  return (
    <div className="mt-4 space-y-4">
      <div className="landing-case-study-effort-row">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-600">Conventional</span>
          <span className="font-bold tabular-nums text-slate-900">{reviewEffort.conventional}</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-slate-400"
            style={{ width: `${(conventional / max) * 100}%` }}
          />
        </div>
      </div>
      <div className="landing-case-study-effort-row">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium" style={{ color: accent.bar }}>
            {enabledLabel}
          </span>
          <span className="font-bold tabular-nums" style={{ color: accent.bar }}>
            {reviewEffort.enabled ?? reviewEffort.dqi}
          </span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="landing-case-study-effort-row__enabled h-full rounded-full"
            style={{
              width: `${(enabled / max) * 100}%`,
              backgroundColor: accent.bar,
            }}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <span
          className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold"
          style={{ backgroundColor: accent.soft, color: accent.bar }}
        >
          {reviewEffort.reduction} reduction
        </span>
        {reviewEffort.costSaving ? (
          <span className="text-sm text-slate-600">
            <span className="font-semibold text-slate-900">
              {reviewEffort.savingsLabel ?? 'Savings'}:{' '}
            </span>
            {reviewEffort.costSaving}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function ValueImpactCards({ valueTable, totalValue, accent }) {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {valueTable.map((row, i) => (
        <motion.div
          key={row.area}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.05, duration: 0.45 }}
          className="landing-case-study-value-card rounded-xl p-4"
          style={{ '--case-study-accent': accent.bar, '--case-study-soft': accent.soft }}
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
            {row.area}
          </p>
          <p className="mt-1.5 text-xl font-extrabold tracking-tight" style={{ color: accent.bar }}>
            {row.value}
          </p>
        </motion.div>
      ))}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: valueTable.length * 0.05, duration: 0.45 }}
        className="landing-case-study-value-card landing-case-study-value-card--total rounded-xl p-4 sm:col-span-2"
        style={{ '--case-study-accent': accent.bar, '--case-study-soft': accent.soft }}
      >
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
          Total value generated
        </p>
        <p className="mt-1.5 text-2xl font-extrabold tracking-tight" style={{ color: accent.bar }}>
          {totalValue}
        </p>
      </motion.div>
    </div>
  );
}

function ModulePreview({ slug, accent, Icon, videoUrl, onPlayVideo }) {
  const preview = previewBySlug[slug];
  const moduleCode = slug.toUpperCase();
  const hasVideo = Boolean(videoUrl);

  if (!preview) {
    return (
      <div
        className="landing-case-study-detail-preview-fallback flex h-full min-h-[220px] items-center justify-center rounded-[1.25rem]"
        style={{ backgroundColor: accent.soft, color: accent.bar }}
      >
        <Icon className="h-16 w-16 opacity-40" aria-hidden />
      </div>
    );
  }

  return (
    <div className="landing-case-study-detail-preview relative">
      <span className="landing-case-study-card__grid" aria-hidden />
      <div className="relative z-[1]">
        <div className="landing-case-study-card__browser overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-lg">
          <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/90 px-3 py-2">
            <div className="landing-module-featured__preview-chrome !mb-0 !pl-0" aria-hidden>
              <span />
              <span />
              <span />
            </div>
          </div>
          <div className="group relative overflow-hidden bg-slate-50">
            <img
              src={preview.image}
              alt={preview.alt}
              className="block h-52 w-full object-cover object-left-top transition duration-300 group-hover:scale-[1.01] sm:h-60"
              loading="eager"
              decoding="async"
            />
            {hasVideo ? (
              <button
                type="button"
                onClick={onPlayVideo}
                className="absolute inset-0 flex items-center justify-center bg-slate-900/25 transition hover:bg-slate-900/35"
                aria-label="Play module demo video"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-lg ring-1 ring-white/80 transition group-hover:scale-105 sm:h-[4.5rem] sm:w-[4.5rem]">
                  <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" aria-hidden />
                </span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
      <span
        className="absolute left-4 top-4 z-[2] inline-flex items-center gap-1.5 rounded-lg border border-white/80 bg-white/95 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider shadow-md backdrop-blur-sm"
        style={{ color: accent.bar }}
      >
        <Icon className="h-3.5 w-3.5" aria-hidden />
        {moduleCode}
      </span>
    </div>
  );
}

function ProjectCaseStudyContent({ study, accent }) {
  const { projectMeta, projectBackground, challenge, implementation, findings, businessImpact, clientOutcome, marketingQuote } =
    study;
  const implementationTitle = implementation.title ?? `${study.moduleKind} implementation`;
  const reviewEffortTitle = businessImpact.reviewEffort?.title ?? 'Engineering review effort';
  const enabledLabel = `${study.moduleKind} enabled`;
  const hasReviewScope = implementation.reviews?.length > 0;
  const hasDeliverableCounts = implementation.deliverables.some((item) => item.count != null);
  const findingsFooterLabel = findings.footerLabel ?? 'Total Findings';
  const hasScheduleBenefits = businessImpact.scheduleBenefits?.length > 0;
  const hasReworkAvoidance = Boolean(businessImpact.reworkAvoidance);
  const hasReviewEffort = Boolean(businessImpact.reviewEffort);
  const hasProductivityImprovement = Boolean(businessImpact.productivityImprovement);
  const hasScheduleImpact = Boolean(businessImpact.scheduleImpact);
  const hasForecastAccuracy = Boolean(businessImpact.forecastAccuracy);
  const hasResourceOptimization = Boolean(businessImpact.resourceOptimization);
  const hasSafetyBenefits = businessImpact.safetyBenefits?.length > 0;
  const impactGridCount = [
    hasReviewEffort,
    hasForecastAccuracy,
    hasResourceOptimization,
    hasReworkAvoidance,
    hasProductivityImprovement,
    hasScheduleImpact,
    businessImpact.costAvoidance,
  ].filter(Boolean).length;
  const impactGridClass = impactGridCount > 1 ? 'lg:grid-cols-2' : '';

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-2">
        <DetailSection title="Project background" accent={accent} id="background" num="01">
          <p>{projectBackground.intro}</p>
          {projectBackground.disciplines?.length > 0 ? (
            <div className="mt-4">
              <BulletList items={projectBackground.disciplines} professional />
            </div>
          ) : null}
          {projectBackground.deliverablesNote ? (
            <p className="mt-4">{projectBackground.deliverablesNote}</p>
          ) : null}
          {projectBackground.closure ? <p className="mt-4">{projectBackground.closure}</p> : null}
        </DetailSection>

        <DetailSection title="Challenge" accent={accent} id="challenge" num="02">
          <p>{challenge.intro}</p>
          {challenge.bullets?.length > 0 ? (
            <div className="mt-4">
              <BulletList items={challenge.bullets} professional />
            </div>
          ) : null}
          {challenge.footnote ? (
            <p className="landing-case-study-detail-callout mt-4 font-medium text-slate-800">
              {challenge.footnote}
            </p>
          ) : null}
        </DetailSection>
      </div>

      <div className={`grid gap-6 ${hasReviewScope ? 'lg:grid-cols-2' : ''}`} id="implementation">
        <DetailSection title={implementationTitle} accent={accent} num="03">
          <p>{implementation.intro}</p>
          {hasDeliverableCounts ? (
            <DeliverableGrid items={implementation.deliverables} accent={accent} />
          ) : (
            <div className="mt-4">
              <BulletList items={implementation.deliverables.map((item) => item.label)} professional />
            </div>
          )}
        </DetailSection>

        {hasReviewScope ? (
          <DetailSection title="Review scope" accent={accent}>
            <p className="mb-4">The system conducted:</p>
            <BulletList items={implementation.reviews} professional />
          </DetailSection>
        ) : null}
      </div>

      <DetailSection
        title={findings.title ?? 'Findings identified'}
        accent={accent}
        id="findings"
        num="04"
      >
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
          <FindingsBarChart rows={findings.rows} accent={accent} />
          <div>
            <div
              className="landing-case-study-findings-total mb-4 rounded-xl p-5 text-center sm:p-6"
              style={{ '--case-study-accent': accent.bar, '--case-study-soft': accent.soft }}
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                {findingsFooterLabel}
              </p>
              <p
                className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl"
                style={{ color: accent.bar }}
              >
                {findings.total}
              </p>
            </div>
            <DataTable
              headers={['Category', 'Quantity']}
              rows={findings.rows.map((row) => [row.category, String(row.count)])}
              footer={[findingsFooterLabel, String(findings.total)]}
            />
          </div>
        </div>
      </DetailSection>

      <div className={`grid gap-6 ${impactGridClass}`} id="impact">
        {hasReviewEffort ? (
          <DetailSection title={reviewEffortTitle} accent={accent}>
            <EffortComparison
              reviewEffort={businessImpact.reviewEffort}
              enabledLabel={enabledLabel}
              accent={accent}
            />
          </DetailSection>
        ) : null}

        {hasForecastAccuracy ? (
          <DetailSection title={businessImpact.forecastAccuracy.title ?? 'Forecast accuracy'} accent={accent}>
            <p>{businessImpact.forecastAccuracy.summary}</p>
            <p className="landing-case-study-detail-shift mt-4 text-lg font-bold text-slate-900">
              {businessImpact.forecastAccuracy.from}
              <span className="mx-2 font-normal text-slate-400">→</span>
              {businessImpact.forecastAccuracy.to}
            </p>
          </DetailSection>
        ) : null}

        {hasResourceOptimization ? (
          <DetailSection title={businessImpact.resourceOptimization.title ?? 'Resource optimization'} accent={accent}>
            <p>{businessImpact.resourceOptimization.summary}</p>
            <p className="mt-4">
              <span className="font-semibold text-slate-900">Reduction: </span>
              {businessImpact.resourceOptimization.reduction}
            </p>
            {businessImpact.resourceOptimization.value ? (
              <p className="mt-2">
                <span className="font-semibold text-slate-900">Equivalent value: </span>
                {businessImpact.resourceOptimization.value}
              </p>
            ) : null}
          </DetailSection>
        ) : null}

        {hasReworkAvoidance ? (
          <DetailSection title={businessImpact.reworkAvoidance.title ?? 'Rework avoidance'} accent={accent}>
            {businessImpact.reworkAvoidance.summary ? (
              <p>
                {businessImpact.reworkAvoidance.summary}
                {businessImpact.reworkAvoidance.inlineCost ? (
                  <>
                    {' '}
                    <span className="font-semibold text-slate-900">
                      {businessImpact.reworkAvoidance.costAvoided}
                    </span>
                  </>
                ) : null}
              </p>
            ) : (
              <p>
                Of the {findings.total} findings,{' '}
                <span className="font-semibold text-slate-900">
                  {businessImpact.reworkAvoidance.highImpact}
                </span>{' '}
                classified as High Impact and{' '}
                <span className="font-semibold text-slate-900">
                  {businessImpact.reworkAvoidance.mediumImpact}
                </span>{' '}
                classified as Medium Impact.
              </p>
            )}
            {!businessImpact.reworkAvoidance.inlineCost ? (
              <p className="mt-4">
                <span className="font-semibold text-slate-900">
                  {businessImpact.reworkAvoidance.costLabel ??
                    (businessImpact.reworkAvoidance.summary
                      ? 'Value: '
                      : 'Estimated construction-stage correction cost avoided: ')}
                </span>
                {businessImpact.reworkAvoidance.costAvoided}
              </p>
            ) : null}
          </DetailSection>
        ) : null}

        {hasProductivityImprovement ? (
          <DetailSection
            title={businessImpact.productivityImprovement.title ?? 'Productivity improvement'}
            accent={accent}
          >
            <p>{businessImpact.productivityImprovement.summary}</p>
            <p className="mt-4">
              <span className="font-semibold text-slate-900">Reduction: </span>
              {businessImpact.productivityImprovement.reduction}
            </p>
            {businessImpact.productivityImprovement.value ? (
              <p className="mt-2">
                <span className="font-semibold text-slate-900">Equivalent value: </span>
                {businessImpact.productivityImprovement.value}
              </p>
            ) : null}
          </DetailSection>
        ) : null}

        {hasScheduleImpact ? (
          <DetailSection title={businessImpact.scheduleImpact.title ?? 'Schedule impact'} accent={accent}>
            <p>{businessImpact.scheduleImpact.summary}</p>
            <p className="mt-4">
              <span className="font-semibold text-slate-900">Delay avoided: </span>
              {businessImpact.scheduleImpact.days}
            </p>
            {businessImpact.scheduleImpact.equivalentValue ? (
              <p className="mt-2">
                <span className="font-semibold text-slate-900">Equivalent value: </span>
                {businessImpact.scheduleImpact.equivalentValue}
              </p>
            ) : null}
          </DetailSection>
        ) : null}

        {businessImpact.costAvoidance ? (
          <DetailSection title={businessImpact.costAvoidance.title ?? 'Cost avoidance'} accent={accent}>
            <p>{businessImpact.costAvoidance.summary}</p>
            <p className="mt-4">
              <span className="font-semibold text-slate-900">Value: </span>
              {businessImpact.costAvoidance.costAvoided}
            </p>
          </DetailSection>
        ) : null}
      </div>

      {businessImpact.procurementBenefits || businessImpact.constructionBenefits ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {businessImpact.procurementBenefits ? (
            <DetailSection title="Procurement benefits" accent={accent}>
              <p>{businessImpact.procurementBenefits.summary}</p>
              <p className="mt-4">
                <span className="font-semibold text-slate-900">Value: </span>
                {businessImpact.procurementBenefits.value}
              </p>
            </DetailSection>
          ) : null}
          {businessImpact.constructionBenefits ? (
            <DetailSection title="Construction benefits" accent={accent}>
              <p>{businessImpact.constructionBenefits.summary}</p>
              <p className="mt-4">
                <span className="font-semibold text-slate-900">Value: </span>
                {businessImpact.constructionBenefits.value}
              </p>
            </DetailSection>
          ) : null}
        </div>
      ) : null}

      {hasScheduleBenefits ? (
        <DetailSection title="Schedule benefit" accent={accent}>
          <BulletList items={businessImpact.scheduleBenefits} professional />
        </DetailSection>
      ) : null}

      {hasSafetyBenefits ? (
        <DetailSection title="Safety improvement" accent={accent}>
          <BulletList items={businessImpact.safetyBenefits} professional />
        </DetailSection>
      ) : null}

      <DetailSection title="Overall value delivered" accent={accent} id="value" num="05">
        <ValueImpactCards
          valueTable={businessImpact.valueTable}
          totalValue={businessImpact.totalValue}
          accent={accent}
        />
      </DetailSection>

      <DetailSection title="Client outcome" accent={accent} id="outcome" num="06">
        <p>{clientOutcome}</p>
      </DetailSection>

      <blockquote
        className="landing-case-study-detail-quote"
        style={{ '--case-study-accent': accent.bar, '--case-study-soft': accent.soft }}
      >
        <div className="flex gap-4 sm:gap-5">
          <Quote
            className="landing-case-study-detail-quote__icon h-8 w-8 shrink-0 sm:h-10 sm:w-10"
            aria-hidden
          />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Marketing statement
            </p>
            <p className="mt-3 text-lg font-semibold leading-relaxed text-slate-900 sm:text-xl lg:text-[1.35rem]">
              &ldquo;{marketingQuote}&rdquo;
            </p>
          </div>
        </div>
      </blockquote>

      <p className="text-center text-xs text-slate-500">
        {projectMeta.client} · {projectMeta.project} · {projectMeta.location} · {projectMeta.phase}
      </p>
    </div>
  );
}

function ModuleCaseStudyContent({ study, accent }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <DetailSection title="Challenge" accent={accent}>
          <p>{study.challenge}</p>
        </DetailSection>
        <DetailSection title="Solution" accent={accent}>
          <p>{study.solution}</p>
        </DetailSection>
      </div>

      <DetailSection title="Key features" accent={accent}>
        <ul className="space-y-3.5">
          {study.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                strokeWidth={2.25}
                aria-hidden
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </DetailSection>

      <div className="grid gap-6 lg:grid-cols-2">
        <DetailSection title="Workflow" accent={accent}>
          <ol className="space-y-3">
            {study.workflow.map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: accent.bar }}
                >
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </DetailSection>

        <DetailSection title="Business benefits" accent={accent}>
          <ul className="space-y-3">
            {study.benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  strokeWidth={2.25}
                  aria-hidden
                />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </DetailSection>
      </div>
    </div>
  );
}

export default function CaseStudyDetail() {
  const { slug } = useParams();
  const study = getCaseStudyBySlug(slug);
  const [videoOpen, setVideoOpen] = useState(false);

  if (!study) {
    return <Navigate to={MARKETING_PAGES.caseStudies} replace />;
  }

  const accent = MODULE_ACCENTS[study.accent] ?? MODULE_ACCENTS.blue;
  const Icon = study.icon;
  const currentIndex = caseStudies.findIndex((item) => item.slug === study.slug);
  const prevStudy = currentIndex > 0 ? caseStudies[currentIndex - 1] : null;
  const nextStudy = currentIndex < caseStudies.length - 1 ? caseStudies[currentIndex + 1] : null;
  const isProjectCaseStudy = Boolean(study.projectCaseStudy);
  const heroStats = isProjectCaseStudy ? getHeroStats(study) : [];
  const localDemoVideoSrc = getDemoVideoSrc(study.slug);
  const youtubeDemoUrl = study.demoVideoUrl;
  const hasPlayableVideo = Boolean(localDemoVideoSrc || youtubeDemoUrl);

  return (
    <MarketingLayout showBanner={false}>
      <section
        className="landing-case-study-detail-hero scroll-mt-28 pt-28 pb-10 sm:pb-12"
        style={{ '--case-study-accent': accent.bar, '--case-study-soft': accent.soft }}
      >
        <div className="landing-case-study-detail-hero__mesh" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
          <Link
            to={MARKETING_PAGES.caseStudies}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0b4d99] transition hover:gap-2.5"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            All case studies
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14">
            <motion.div {...fadeUp}>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="landing-case-study-detail-hero__icon flex h-14 w-14 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: accent.soft, color: accent.bar }}
                >
                  <Icon className="h-7 w-7" aria-hidden />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                    Case study {study.num} · {study.moduleKind}
                  </p>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[2.35rem] lg:leading-[1.12]">
                    <span className="landing-case-study-detail-hero__title-accent">{study.shortTitle}</span>
                    <span className="mt-1 block text-[0.92em] font-bold text-slate-800">
                      {isProjectCaseStudy && study.projectMeta
                        ? study.projectMeta.project
                        : study.title}
                    </span>
                  </h1>
                  {isProjectCaseStudy && study.projectMeta ? (
                    <p className="mt-2 text-sm font-medium text-slate-600 sm:text-base">
                      {study.projectMeta.client} – {study.projectMeta.project}
                      <span className="mx-2 text-slate-300" aria-hidden>
                        |
                      </span>
                      {study.projectMeta.location} · {study.projectMeta.phase}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <span
                  className="landing-case-study-detail-badge rounded-full px-3 py-1.5 text-xs font-semibold"
                  style={{ backgroundColor: accent.soft, color: accent.bar }}
                >
                  {study.metric}
                </span>
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    study.status === 'Production'
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80'
                      : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80'
                  }`}
                >
                  {study.status}
                </span>
              </div>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {study.purpose}
              </p>
            </motion.div>

            <motion.div
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.08 }}
              className="landing-case-study-detail-hero__panel"
            >
              <ModulePreview
                slug={study.slug}
                accent={accent}
                Icon={Icon}
                videoUrl={hasPlayableVideo ? localDemoVideoSrc || youtubeDemoUrl : null}
                onPlayVideo={() => setVideoOpen(true)}
              />
            </motion.div>
          </div>

          {isProjectCaseStudy && study.marketingQuote ? (
            <motion.div
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.12 }}
              className="landing-case-study-detail-exec mt-8 max-w-4xl"
              style={{ '--case-study-accent': accent.bar, '--case-study-soft': accent.soft }}
            >
              <p className="landing-case-study-detail-exec__label">Executive highlight</p>
              <p className="landing-case-study-detail-exec__text">
                &ldquo;{study.marketingQuote}&rdquo;
              </p>
            </motion.div>
          ) : null}
        </div>
      </section>

      {heroStats.length > 0 ? (
        <section
          className="landing-case-study-detail-kpi border-y border-slate-200/80 py-0"
          style={{ '--case-study-accent': accent.bar, '--case-study-soft': accent.soft }}
        >
          <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
            <div className="landing-case-study-detail-kpi-bar">
              {heroStats.map((stat, i) => {
                const StatIcon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05, duration: 0.4 }}
                    className="landing-case-study-detail-kpi-bar__item"
                  >
                    <StatIcon className="landing-case-study-detail-kpi-bar__icon h-5 w-5" aria-hidden />
                    <span className="landing-case-study-detail-kpi-bar__value">{stat.value}</span>
                    <span className="landing-case-study-detail-kpi-bar__label">{stat.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      <section className="landing-case-study-detail-body scroll-mt-28 py-12 sm:py-16">
        <div className="landing-case-study-detail-body__bg" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] space-y-8 px-5 lg:px-10">
          <motion.div {...fadeUp}>
            <SectionLabel>{isProjectCaseStudy ? 'Project case study' : 'Case study'}</SectionLabel>
          </motion.div>

          {isProjectCaseStudy ? (
            <ProjectCaseStudyContent study={study} accent={accent} />
          ) : (
            <ModuleCaseStudyContent study={study} accent={accent} />
          )}
        </div>
      </section>

      <section className="landing-case-study-detail-footer border-t border-slate-200/80 py-10">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <div className="landing-case-study-detail-footer__inner flex flex-col gap-4 rounded-[1.25rem] border border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          {prevStudy ? (
            <Link
              to={`${MARKETING_PAGES.caseStudies}/${prevStudy.slug}`}
              className="landing-case-study-detail-nav inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              {prevStudy.shortTitle}
            </Link>
          ) : (
            <span />
          )}

          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0c2340] to-[#1e4d73] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110"
          >
            Open workspace
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>

          {nextStudy ? (
            <Link
              to={`${MARKETING_PAGES.caseStudies}/${nextStudy.slug}`}
              className="landing-case-study-detail-nav inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 sm:ml-auto"
            >
              {nextStudy.shortTitle}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ) : null}
          </div>
        </div>
      </section>

      {localDemoVideoSrc ? (
        <DemoVideoModal
          open={videoOpen}
          videoSrc={localDemoVideoSrc}
          title={`${study.moduleKind} demo — ${study.shortTitle}`}
          slug={study.slug}
          onClose={() => setVideoOpen(false)}
        />
      ) : (
        <YouTubeVideoModal
          open={videoOpen}
          videoUrl={youtubeDemoUrl}
          title={`${study.moduleKind} demo — ${study.shortTitle}`}
          onClose={() => setVideoOpen(false)}
        />
      )}
    </MarketingLayout>
  );
}
