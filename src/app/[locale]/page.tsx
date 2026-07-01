import Navbar from "@/components/navbar/Navbar";
import HeroSection from "@/components/hero/HeroSection";
import StatsSection from "@/components/stats/StatsSection";
import ToolSection from "@/components/tool/ToolSection";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />
      <Navbar />
      <HeroSection />
      <StatsSection />
      <ToolSection />
    </main>
  );
}
