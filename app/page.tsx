import { About } from "@/components/About";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { LaptopStage } from "@/components/LaptopStage";
import { Projects } from "@/components/Projects";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <LaptopStage />
        <About />
        <Projects />
      </main>
      <Footer />
    </>
  );
}
