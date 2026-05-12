export default function DashboardFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="shrink-0 border-t border-[#DCEBFF] bg-gradient-to-r from-[#f4f8ff] via-[#eef4ff] to-[#f7faff] px-6 py-3 text-center text-[11px] text-[#5d6f9d] dark:border-[#2a2b4f] dark:from-[#1c1e33] dark:via-[#1b1d31] dark:to-[#1a1a2e] dark:text-[#8b9cc9]">
      <span className="font-medium text-[#4f6fa3] dark:text-blue-200/90">Petrolenz</span>
      {' · '}
      AI-powered QA/QC for engineering
      {' · '}
      <span className="tabular-nums">© {year}</span>
    </footer>
  );
}
