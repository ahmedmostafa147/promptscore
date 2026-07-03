import Navbar from "@/components/navbar/Navbar";
import HeroSection from "@/components/hero/HeroSection";
import ToolSection from "@/components/tool/ToolSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <div className="cyber-aurora" aria-hidden="true"></div>
      <Navbar />
      <main className="relative px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto pb-32 pt-12">
        <section className="text-center mb-32 relative">
          <HeroSection />
          <ToolSection />
        </section>
      </main>
      <Footer />
    </>
  );
}
