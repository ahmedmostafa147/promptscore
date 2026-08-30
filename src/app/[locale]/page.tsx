import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/layout/HeroSection';
import Navbar from '@/components/layout/Navbar';
import PromptOptimizer from '@/features/prompt-optimizer/components/PromptOptimizer';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="ruled-page" aria-hidden="true" />
      <Navbar />
      <main id="top" className="mx-auto w-full max-w-page flex-1 px-gutter pb-24 md:px-gutter-lg">
        <HeroSection />
        <PromptOptimizer />
      </main>
      <Footer />
    </div>
  );
}
