import MarketingLayout from './MarketingLayout';
import { AboutSection } from './sections/AboutSection';

export default function AboutUs() {
  return (
    <MarketingLayout showBanner={false}>
      <AboutSection />
    </MarketingLayout>
  );
}
