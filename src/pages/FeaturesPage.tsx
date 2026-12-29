import React from 'react';
import { FeaturesSection } from '@/sections/FeaturesSection';
import { ExplodedPrinterSection } from '@/sections/ExplodedPrinterSection';

export const FeaturesPage: React.FC = () => {
  return (
    <div className="pt-20">
      <FeaturesSection />
      <ExplodedPrinterSection />
    </div>
  );
};
