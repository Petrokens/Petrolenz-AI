import MarketingLayout from './MarketingLayout';
import { SolutionsSection } from './sections/SolutionsSection';

export default function Solutions() {
  return (
    <MarketingLayout showBanner={false}>
      <SolutionsSection />
    </MarketingLayout>
  );
}
