import MarketingLayout from './MarketingLayout';
import { LegalPageSection } from './components/LegalPageSection';
import { PRIVACY_POLICY } from './legalPages';

export default function PrivacyPolicy() {
  return (
    <MarketingLayout showBanner={false}>
      <LegalPageSection {...PRIVACY_POLICY} />
    </MarketingLayout>
  );
}
