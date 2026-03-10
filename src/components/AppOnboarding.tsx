/**
 * AppOnboarding – First launch onboarding flow
 * 3 screens: Track visits, Walk maps, Photo updates
 */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Camera, Footprints } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isNativeApp } from "@/utils/platform";

const ONBOARDING_KEY = "onboardingCompleted";

export function hasCompletedOnboarding(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_KEY) === "true";
  } catch {
    return false;
  }
}

export function setOnboardingCompleted(): void {
  try {
    localStorage.setItem(ONBOARDING_KEY, "true");
  } catch {
    // ignore
  }
}

const SLIDES = [
  {
    icon: MapPin,
    title: "Track pet visits",
    description: "See when the pet sitter arrives and follow the visit in real time.",
  },
  {
    icon: Footprints,
    title: "See walk maps",
    description: "View the route of every walk with distance and duration.",
  },
  {
    icon: Camera,
    title: "Receive photo updates",
    description: "Get photos and reports from each visit directly in the app.",
  },
];

export default function AppOnboarding() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isNativeApp() || hasCompletedOnboarding()) return;
  }, []);

  const handleFinish = () => {
    setOnboardingCompleted();
    navigate("/login", { replace: true });
  };

  const handleNext = () => {
    if (step < SLIDES.length - 1) {
      setStep(step + 1);
    } else {
      handleFinish();
    }
  };

  const slide = SLIDES[step];
  const Icon = slide.icon;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-primary/5 to-background">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-8">
          <Icon className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-xl font-heading font-bold text-foreground text-center mb-3">
          {slide.title}
        </h2>
        <p className="text-muted-foreground text-center max-w-sm mb-8">
          {slide.description}
        </p>
        <div className="flex gap-2 mb-12">
          {SLIDES.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === step ? "w-6 bg-primary" : "w-1.5 bg-muted"
              }`}
            />
          ))}
        </div>
      </div>
      <div className="px-6 pb-12 safe-area-pb">
        <Button className="w-full" size="lg" onClick={handleNext}>
          {step < SLIDES.length - 1 ? "Next" : "Get started"}
        </Button>
      </div>
    </div>
  );
}
