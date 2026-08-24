import MarketingLayout from './MarketingLayout';
import { LegalPageSection } from './components/LegalPageSection';
import { LEGAL_AND_SECURITY } from './legalPages';

export default function LegalSecurity() {
  return (
    <MarketingLayout showBanner={false}>
      <LegalPageSection {...LEGAL_AND_SECURITY} />
    </MarketingLayout>
  );
}
