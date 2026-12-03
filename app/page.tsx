import { Header } from "@/components/Header";
import { Providers } from "@/components/Providers";
import { About } from "@/components/sections/About";
import { Currently } from "@/components/sections/Currently";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { Interests } from "@/components/sections/Interests";
import { LaptopStage } from "@/components/sections/LaptopStage";
import { PcBuilder } from "@/components/sections/PcBuilder";
import { Projects } from "@/components/sections/Projects";
import { Setup } from "@/components/sections/Setup";

export default function Home() {
  return (
    <Providers>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-volt focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <LaptopStage />
        <About />
        <Interests />
        <Projects />
        <PcBuilder />
        <Setup />
        <Currently />
      </main>
      <Footer />
    </Providers>
  );
}
