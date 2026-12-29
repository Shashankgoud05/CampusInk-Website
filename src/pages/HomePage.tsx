import React from 'react';
import { HeroSection } from '@/sections/HeroSection';
import { ScrollStorySection } from '@/sections/ScrollStorySection';
import { ExplodedPrinterSection } from '@/sections/ExplodedPrinterSection';
import { InteractiveDemoSection } from '@/sections/InteractiveDemoSection';
import { FeaturesSection } from '@/sections/FeaturesSection';
import { CompatibilitySection } from '@/sections/CompatibilitySection';
import { DownloadSection } from '@/sections/DownloadSection';
import { UseCasesSection } from '@/sections/UseCasesSection';
import { FAQSection } from '@/sections/FAQSection';

export const HomePage: React.FC = () => {
  return (
    <>
      <HeroSection />
      <ScrollStorySection />
      <ExplodedPrinterSection />
      <InteractiveDemoSection />
      <FeaturesSection />
      <CompatibilitySection />
      <DownloadSection />
      <UseCasesSection />
      <FAQSection />
    </>
  );
};
