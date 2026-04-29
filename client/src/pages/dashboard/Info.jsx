const capabilityCards = [
  {
    title: 'Discipline-Specific Checks',
    description:
      'Advanced AI algorithms perform discipline-specific engineering checks for Piping, Process, Mechanical, Electrical, Instrumentation, and Civil engineering documents.',
  },
  {
    title: 'Compliance Validation',
    description:
      'Logic-based validation ensures compliance with industry standards, codes, and client specifications automatically.',
  },
  {
    title: 'Cross-Document Consistency',
    description:
      'Intelligent cross-referencing ensures consistency across multiple engineering documents and drawings.',
  },
  {
    title: 'Missing Input Detection',
    description:
      'Automatically identifies missing inputs, incomplete data, and gaps in engineering deliverables.',
  },
];

const stats = [
  { value: '95%', label: 'Error Detection Rate' },
  { value: '70%', label: 'Time Reduction in QC' },
  { value: '100%', label: 'Compliance Coverage' },
];

const keyBenefits = [
  'Reduces manual QC effort by up to 70%',
  'Ensures 100% compliance with standards',
  'Catches errors before project delivery',
  'Improves document quality and consistency',
];

const idealFor = [
  'Engineering Design Teams',
  'Quality Assurance Departments',
  'EPC Project Teams',
  'Technical Review Committees',
];

export default function Info() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <section className="rounded-2xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-6 md:p-8">
        <p className="text-sm font-semibold tracking-wide uppercase text-[#0B4D99] dark:text-blue-300">
          PETROLENZ(R)
        </p>
        <h1 className="mt-2 text-2xl md:text-3xl font-bold text-[#0B4D99] dark:text-blue-300">
          AI-Based Engineering QA/QC Tool
        </h1>
        <p className="mt-4 text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
          PETROLENZ(R) is a game-changing, AI-powered Quality Assurance and Quality Control
          (QA/QC) platform designed to revolutionize the way engineering deliverables are
          validated. Leveraging state-of-the-art Natural Language Processing (NLP) and Computer
          Vision, PETROLENZ intelligently scans, analyzes, and cross-references thousands of
          engineering documents including P&IDs, datasheets, isometrics, and 3D models. It
          automates the tedious and error-prone process of manual checking, ensuring strict
          adherence to international codes (ASME, API, ISO), project specifications, and client
          standards, delivering error-free designs with unmatched speed and accuracy.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-5"
          >
            <p className="text-3xl font-bold text-[#0B4D99] dark:text-blue-300">{item.value}</p>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{item.label}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-6">
        <h2 className="text-xl font-semibold text-[#0B4D99] dark:text-blue-300">
          AI-Powered Quality Assurance
        </h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {capabilityCards.map((card) => (
            <article
              key={card.title}
              className="rounded-xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-[#F7FAFF] dark:bg-[#1a1b31] p-4"
            >
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{card.title}</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{card.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-6">
        <h2 className="text-xl font-semibold text-[#0B4D99] dark:text-blue-300">
          Automated QC Reports with Traceability
        </h2>
        <p className="mt-3 text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
          Generate comprehensive quality control reports automatically with full traceability.
          Every check, validation, and issue is documented with references to source documents,
          standards, and responsible parties. Export reports in multiple formats for easy sharing
          and audit trails.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
        <div className="rounded-2xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-6">
          <h2 className="text-lg font-semibold text-[#0B4D99] dark:text-blue-300">Key Benefits</h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-700 dark:text-gray-300">
            {keyBenefits.map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-6">
          <h2 className="text-lg font-semibold text-[#0B4D99] dark:text-blue-300">Ideal For</h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-700 dark:text-gray-300">
            {idealFor.map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
