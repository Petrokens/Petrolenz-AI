import MarketingLayout from './MarketingLayout';
import { HeroSection } from './sections/HeroSection';

export default function Home() {
  return (
    <MarketingLayout showBanner={false}>
      <HeroSection />
    </MarketingLayout>
  );
}
