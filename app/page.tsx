import Header from "@/components/Header";
import SmoothScroll from "@/components/SmoothScroll";
import Hero from "@/components/Hero";
import Park from "@/components/Park";
import Rides from "@/components/Rides";
import Learn from "@/components/Learn";
import Stable from "@/components/Stable";
import Stay from "@/components/Stay";
import Groups from "@/components/Groups";
import Dining from "@/components/Dining";
import Visit from "@/components/Visit";
import Footer from "@/components/Footer";

export default function Page() {
  return (
    <>
      <a className="skip" href="#park">Skip to content</a>
      <SmoothScroll />
      <Header />
      <main>
        <Hero />
        <Park />
        <Rides />
        <Learn />
        <Stable />
        <Stay />
        <Groups />
        <Dining />
        <Visit />
      </main>
      <Footer />
    </>
  );
}
