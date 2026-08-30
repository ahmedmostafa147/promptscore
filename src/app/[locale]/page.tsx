import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/layout/HeroSection';
import Navbar from '@/components/layout/Navbar';
import PromptOptimizer from '@/features/prompt-optimizer/components/PromptOptimizer';

export default function HomePage() {
  return (
    <>
      <div className="cyber-aurora" aria-hidden="true" />
      <Navbar />
      <main
        id="top"
        className="relative px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto pb-32"
      >
        <section className="text-center mb-32 relative">
          <HeroSection />
          <PromptOptimizer />
        </section>
      </main>
      <Footer />
    </>
  );
}
