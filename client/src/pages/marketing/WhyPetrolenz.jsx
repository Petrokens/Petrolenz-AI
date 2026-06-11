import MarketingLayout from './MarketingLayout';
import { WhySection } from './sections/WhySection';

export default function WhyPetrolenz() {
  return (
    <MarketingLayout showBanner={false}>
      <WhySection />
    </MarketingLayout>
  );
}
