import { MotionConfig } from "framer-motion";
import HeroSection from "../../components/public/HeroSection";
import FeaturesSection from "../../components/public/Features";
import StepsSection from "../../components/public/StepSection";
import Footer from "../../components/public/Footer";

const Landing = () => {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#121214] text-white font-studio overflow-x-hidden scroll-smooth">
        <HeroSection />
        <div id="features">
          <FeaturesSection />
        </div>
        <div id="how-it-works">
          <StepsSection />
        </div>
        <div id="ready-to-deploy">
          <Footer />
        </div>
      </div>
    </MotionConfig>
  );
};

export default Landing;
