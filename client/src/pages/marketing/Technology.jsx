import MarketingLayout from './MarketingLayout';
import { TechnologySection } from './sections/TechnologySection';

export default function Technology() {
  return (
    <MarketingLayout showBanner={false}>
      <TechnologySection />
    </MarketingLayout>
  );
}
