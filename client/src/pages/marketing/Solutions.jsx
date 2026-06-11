import MarketingLayout from './MarketingLayout';
import { EcosystemSection } from './sections/EcosystemSection';
import { SolutionsModulesSection } from './sections/SolutionsModulesSection';

export default function Solutions() {
  return (
    <MarketingLayout>
      <SolutionsModulesSection />
      <EcosystemSection />
    </MarketingLayout>
  );
}
