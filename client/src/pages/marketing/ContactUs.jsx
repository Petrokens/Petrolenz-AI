import MarketingLayout from './MarketingLayout';
import { ContactSection } from './sections/ContactSection';

export default function ContactUs() {
  return (
    <MarketingLayout showBanner={false}>
      <ContactSection />
    </MarketingLayout>
  );
}
