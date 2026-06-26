import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Quote } from 'lucide-react';
import MarketingLayout from './MarketingLayout';
import { ResourcesSubNav } from './components/ResourcesSubNav';
import { SectionLabel } from './components/SectionLabel';
import { fadeUp } from './motion';
import { MARKETING_PAGES } from './config';
import { MODULE_ACCENTS } from './data';
import { caseStudies, getCaseStudyBySlug } from './caseStudiesData';

function DetailSection({ title, children, className = '' }) {
  return (
    <section
      className={`rounded-[1.35rem] border border-slate-200/90 bg-white p-6 shadow-[0_20px_48px_-28px_rgba(15,23,42,0.1)] sm:p-8 ${className}`}
    >
      <h2 className="text-xl font-bold tracking-tight text-slate-900">{title}</h2>
      <div className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem]">{children}</div>
    </section>
  );
}

function BulletList({ items }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
            strokeWidth={2.25}
            aria-hidden
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function DataTable({ headers, rows, footer }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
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

function ProjectCaseStudyContent({ study, accent }) {
  const { projectMeta, projectBackground, challenge, implementation, findings, businessImpact, clientOutcome, marketingQuote } =
    study;
  const implementationTitle = implementation.title ?? `${study.moduleKind} implementation`;
  const reviewEffortTitle = businessImpact.reviewEffort.title ?? 'Engineering review effort';
  const reviewUnit = businessImpact.reviewEffort.unit ?? 'MH';
  const reviewRowLabel =
    businessImpact.reviewEffort.rowLabel ?? `Review manhours (${reviewUnit})`;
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
  const hasExtendedBenefits =
    businessImpact.costAvoidance ||
    businessImpact.procurementBenefits ||
    businessImpact.constructionBenefits;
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
    <div className="space-y-6">
      <DetailSection title="Project background">
        <p>{projectBackground.intro}</p>
        {projectBackground.disciplines?.length > 0 ? (
          <div className="mt-4">
            <BulletList items={projectBackground.disciplines} />
          </div>
        ) : null}
        {projectBackground.deliverablesNote ? (
          <p className="mt-4">{projectBackground.deliverablesNote}</p>
        ) : null}
        {projectBackground.closure ? <p className="mt-4">{projectBackground.closure}</p> : null}
      </DetailSection>

      <DetailSection title="Challenge">
        <p>{challenge.intro}</p>
        {challenge.bullets?.length > 0 ? (
          <div className="mt-4">
            <BulletList items={challenge.bullets} />
          </div>
        ) : null}
        {challenge.footnote ? (
          <p className="mt-4 font-medium text-slate-800">{challenge.footnote}</p>
        ) : null}
      </DetailSection>

      <div className={`grid gap-6 ${hasReviewScope ? 'lg:grid-cols-2' : ''}`}>
        <DetailSection title={implementationTitle}>
          <p>{implementation.intro}</p>
          {hasDeliverableCounts ? (
            <ul className="mt-4 space-y-2">
              {implementation.deliverables.map((item) => (
                <li key={item.label} className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 px-4 py-2.5">
                  <span>{item.label}</span>
                  <span className="font-bold text-slate-900" style={{ color: accent.bar }}>
                    {item.count}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4">
              <BulletList items={implementation.deliverables.map((item) => item.label)} />
            </div>
          )}
        </DetailSection>

        {hasReviewScope ? (
          <DetailSection title="Review scope">
            <p className="mb-4">The system conducted:</p>
            <BulletList items={implementation.reviews} />
          </DetailSection>
        ) : null}
      </div>

      <DetailSection title={findings.title ?? 'Findings identified'}>
        <DataTable
          headers={['Category', 'Quantity']}
          rows={findings.rows.map((row) => [row.category, String(row.count)])}
          footer={[findingsFooterLabel, String(findings.total)]}
        />
      </DetailSection>

      <div className={`grid gap-6 ${impactGridClass}`}>
        {hasReviewEffort ? (
          <DetailSection title={reviewEffortTitle}>
            <DataTable
              headers={['Item', 'Conventional', enabledLabel]}
              rows={[
                [
                  reviewRowLabel,
                  businessImpact.reviewEffort.conventional,
                  businessImpact.reviewEffort.enabled ?? businessImpact.reviewEffort.dqi,
                ],
                ['Reduction', '—', businessImpact.reviewEffort.reduction],
              ]}
            />
            {businessImpact.reviewEffort.costSaving ? (
              <p className="mt-4">
                <span className="font-semibold text-slate-900">
                  {businessImpact.reviewEffort.savingsLabel ?? 'Savings'}:{' '}
                </span>
                {businessImpact.reviewEffort.costSaving}
              </p>
            ) : null}
          </DetailSection>
        ) : null}

        {hasForecastAccuracy ? (
          <DetailSection title={businessImpact.forecastAccuracy.title ?? 'Forecast accuracy'}>
            <p>{businessImpact.forecastAccuracy.summary}</p>
            <p className="mt-4 text-lg font-bold text-slate-900">
              {businessImpact.forecastAccuracy.from}
              <span className="mx-2 font-normal text-slate-400">→</span>
              {businessImpact.forecastAccuracy.to}
            </p>
          </DetailSection>
        ) : null}

        {hasResourceOptimization ? (
          <DetailSection title={businessImpact.resourceOptimization.title ?? 'Resource optimization'}>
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
          <DetailSection title={businessImpact.reworkAvoidance.title ?? 'Rework avoidance'}>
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
                <span className="font-semibold text-slate-900">{businessImpact.reworkAvoidance.highImpact}</span>{' '}
                classified as High Impact and{' '}
                <span className="font-semibold text-slate-900">{businessImpact.reworkAvoidance.mediumImpact}</span>{' '}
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
          <DetailSection title={businessImpact.productivityImprovement.title ?? 'Productivity improvement'}>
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
          <DetailSection title={businessImpact.scheduleImpact.title ?? 'Schedule impact'}>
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
          <DetailSection title={businessImpact.costAvoidance.title ?? 'Cost avoidance'}>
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
            <DetailSection title="Procurement benefits">
              <p>{businessImpact.procurementBenefits.summary}</p>
              <p className="mt-4">
                <span className="font-semibold text-slate-900">Value: </span>
                {businessImpact.procurementBenefits.value}
              </p>
            </DetailSection>
          ) : null}
          {businessImpact.constructionBenefits ? (
            <DetailSection title="Construction benefits">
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
        <DetailSection title="Schedule benefit">
          <BulletList items={businessImpact.scheduleBenefits} />
        </DetailSection>
      ) : null}

      {hasSafetyBenefits ? (
        <DetailSection title="Safety improvement">
          <BulletList items={businessImpact.safetyBenefits} />
        </DetailSection>
      ) : null}

      <DetailSection title="Overall value delivered">
        <DataTable
          headers={['Benefit Area', 'Value']}
          rows={businessImpact.valueTable.map((row) => [row.area, row.value])}
          footer={['Total Value Generated', businessImpact.totalValue]}
        />
      </DetailSection>

      <DetailSection title="Client outcome">
        <p>{clientOutcome}</p>
      </DetailSection>

      <blockquote
        className="rounded-[1.35rem] border border-slate-200/90 p-6 sm:p-8"
        style={{ backgroundColor: accent.soft }}
      >
        <div className="flex gap-4">
          <Quote className="h-8 w-8 shrink-0 opacity-40" style={{ color: accent.bar }} aria-hidden />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Marketing statement</p>
            <p className="mt-3 text-lg font-semibold leading-relaxed text-slate-900 sm:text-xl">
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
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <DetailSection title="Challenge">
          <p>{study.challenge}</p>
        </DetailSection>
        <DetailSection title="Solution">
          <p>{study.solution}</p>
        </DetailSection>
      </div>

      <DetailSection title="Key features">
        <ul className="space-y-3">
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
        <DetailSection title="Workflow">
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

        <DetailSection title="Business benefits">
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
    </>
  );
}

export default function CaseStudyDetail() {
  const { slug } = useParams();
  const study = getCaseStudyBySlug(slug);

  if (!study) {
    return <Navigate to={MARKETING_PAGES.caseStudies} replace />;
  }

  const accent = MODULE_ACCENTS[study.accent] ?? MODULE_ACCENTS.blue;
  const Icon = study.icon;
  const currentIndex = caseStudies.findIndex((item) => item.slug === study.slug);
  const prevStudy = currentIndex > 0 ? caseStudies[currentIndex - 1] : null;
  const nextStudy = currentIndex < caseStudies.length - 1 ? caseStudies[currentIndex + 1] : null;
  const isProjectCaseStudy = Boolean(study.projectCaseStudy);

  return (
    <MarketingLayout showBanner={false}>
      <ResourcesSubNav />

      <section className="scroll-mt-28 pt-16 pb-10">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <Link
            to={MARKETING_PAGES.caseStudies}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0b4d99] transition hover:gap-2.5"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            All case studies
          </Link>

          <motion.div {...fadeUp} className="mt-8">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="flex h-14 w-14 items-center justify-center rounded-2xl"
                style={{ backgroundColor: accent.soft, color: accent.bar }}
              >
                <Icon className="h-7 w-7" aria-hidden />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                  Case study {study.num} · {study.moduleKind}
                </p>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  {study.title}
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
                className="rounded-full px-3 py-1 text-xs font-semibold"
                style={{ backgroundColor: accent.soft, color: accent.bar }}
              >
                {study.metric}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  study.status === 'Production'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {study.status}
              </span>
            </div>

            <p className="mt-6 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {study.purpose}
            </p>
          </motion.div>
        </div>
      </section>

      <section className="border-t border-slate-200/80 bg-slate-50/60 py-12 sm:py-16">
        <div className="mx-auto max-w-[1280px] space-y-6 px-5 lg:px-10">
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

      <section className="border-t border-slate-200/80 bg-white py-10">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-5 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          {prevStudy ? (
            <Link
              to={`${MARKETING_PAGES.caseStudies}/${prevStudy.slug}`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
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
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 sm:ml-auto"
            >
              {nextStudy.shortTitle}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ) : null}
        </div>
      </section>
    </MarketingLayout>
  );
}
