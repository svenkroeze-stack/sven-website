import { About } from "@/components/About";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Projects } from "@/components/Projects";
import { Stage } from "@/components/Stage";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Stage />
        <About />
        <Projects />
      </main>
      <Footer />
    </>
  );
}
