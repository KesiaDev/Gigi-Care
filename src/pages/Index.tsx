import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ServicesSection from "@/components/ServicesSection";
import ProfessionalDifferentialSection from "@/components/ProfessionalDifferentialSection";
import WhyPetSitterSection from "@/components/WhyPetSitterSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import ProtocolSection from "@/components/ProtocolSection";
import TechShowcaseSection from "@/components/TechShowcaseSection";
import DifferentialSection from "@/components/DifferentialSection";
import GallerySection from "@/components/GallerySection";
import VideoSection from "@/components/VideoSection";
import EducationalSection from "@/components/EducationalSection";
import FAQSection from "@/components/FAQSection";
import CTASection from "@/components/CTASection";
import FooterSection from "@/components/FooterSection";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <AboutSection />
      <ServicesSection />
      <ProfessionalDifferentialSection />
      <WhyPetSitterSection />
      <TestimonialsSection />
      <ProtocolSection />
      <TechShowcaseSection />
      <DifferentialSection />
      <GallerySection />
      <VideoSection />
      <EducationalSection />
      <FAQSection />
      <CTASection />
      <FooterSection />
    </div>
  );
};

export default Index;
