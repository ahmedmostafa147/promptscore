import Navbar from '@/components/navbar/Navbar';
import HeroSection from '@/components/hero/HeroSection';
import StatsSection from '@/components/stats/StatsSection';
import ToolSection from '@/components/tool/ToolSection';
import HowItWorks from '@/components/how-it-works/HowItWorks';
import TrustSection from '@/components/trust/TrustSection';
import PricingSection from '@/components/pricing/PricingSection';
import FinalCta from '@/components/cta/FinalCta';
import styles from './page.module.css';

export default function Home() {
  return (
    <main className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />
      <Navbar />
      <HeroSection />
      <StatsSection />
      <ToolSection />
      <HowItWorks />
      <TrustSection />
      <PricingSection />
      <FinalCta />
    </main>
  );
}
