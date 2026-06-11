import MarketingLayout from './MarketingLayout';
import { PlatformSection } from './sections/PlatformSection';

export default function Platform() {
  return (
    <MarketingLayout showBanner={false}>
      <PlatformSection />
    </MarketingLayout>
  );
}
