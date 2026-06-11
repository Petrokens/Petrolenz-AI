import MarketingLayout from './MarketingLayout';
import { ChallengeSection } from './sections/ChallengeSection';
import { ExecutiveSection } from './sections/ExecutiveSection';
import { HeroSection } from './sections/HeroSection';
import { HomeIndustriesSection } from './sections/HomeIndustriesSection';
import { HomeWhySection } from './sections/HomeWhySection';
import { ImpactSection } from './sections/ImpactSection';
import { IntroducingSection } from './sections/IntroducingSection';
import { SolutionsModulesSection } from './sections/SolutionsModulesSection';

export default function Home() {
  return (
    <MarketingLayout showBanner={false}>
      <HeroSection />
      <ChallengeSection />
      <IntroducingSection />
      <ImpactSection />
      <SolutionsModulesSection />
      <HomeIndustriesSection />
      <HomeWhySection />
      <ExecutiveSection />
    </MarketingLayout>
  );
}
