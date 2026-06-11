import MarketingLayout from './MarketingLayout';
import { ResourcesSection } from './sections/ResourcesSection';

export default function Resources() {
  return (
    <MarketingLayout showBanner={false}>
      <ResourcesSection />
    </MarketingLayout>
  );
}
