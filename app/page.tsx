import { About } from "@/components/About";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Projects } from "@/components/Projects";
import { Stage } from "@/components/Stage";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Stage />
        <Work />
        <About />
        <Projects />
      </main>
      <Footer />
    </>
  );
}
