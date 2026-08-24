import MarketingLayout from './MarketingLayout';
import { LegalPageSection } from './components/LegalPageSection';
import { TERMS_AND_CONDITIONS } from './legalPages';

export default function TermsAndConditions() {
  return (
    <MarketingLayout showBanner={false}>
      <LegalPageSection {...TERMS_AND_CONDITIONS} />
    </MarketingLayout>
  );
}
