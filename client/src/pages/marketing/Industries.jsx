import MarketingLayout from './MarketingLayout';
import { IndustriesSection } from './sections/IndustriesSection';

export default function Industries() {
  return (
    <MarketingLayout showBanner={false}>
      <IndustriesSection />
    </MarketingLayout>
  );
}
