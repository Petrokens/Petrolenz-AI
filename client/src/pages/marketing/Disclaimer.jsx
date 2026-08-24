import MarketingLayout from './MarketingLayout';
import { LegalPageSection } from './components/LegalPageSection';
import { DISCLAIMER } from './legalPages';

export default function Disclaimer() {
  return (
    <MarketingLayout showBanner={false}>
      <LegalPageSection {...DISCLAIMER} />
    </MarketingLayout>
  );
}
