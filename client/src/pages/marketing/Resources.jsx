import MarketingLayout from './MarketingLayout';
import { ResourcesSubNav } from './components/ResourcesSubNav';
import { ResourcesSection } from './sections/ResourcesSection';

export default function Resources() {
  return (
    <MarketingLayout showBanner={false}>
      <ResourcesSubNav />
      <ResourcesSection />
    </MarketingLayout>
  );
}
