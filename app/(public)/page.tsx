import Footer from "@/components/Footer";
import BrowseByCategorie from "@/components/pages/Home/BrowseByCategorie";
import CtaBanner from "@/components/pages/Home/CtaBanner";
import EndingSoon from "@/components/pages/Home/EndingSoon";
import HeroSection from "@/components/pages/Home/HeroSection";
import HowItWorks from "@/components/pages/Home/HowItWorks";
import LiveBides from "@/components/pages/Home/LiveBides";
import LiveEvents from "@/components/pages/Home/LiveEvents";
import TrustBar from "@/components/pages/Home/TrustBar";

export default function Home() {
  return (
    <>
      <LiveEvents />
      <HeroSection />
      {/* <TrustBar /> */}
      <LiveBides />
      <EndingSoon />
      <BrowseByCategorie />
      <HowItWorks />
      <CtaBanner />
      <Footer />
    </>
  );
}