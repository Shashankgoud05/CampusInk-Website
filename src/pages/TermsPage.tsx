import React from 'react';

export const TermsPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-[#F5F7FA]">Terms of Use</h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#BFC8D6]">
        <p>
          By accessing the CampusInk website and documentation, you agree to the following terms.
        </p>
        <h2 className="font-heading text-lg font-semibold text-[#F5F7FA]">
          1. Software &amp; Compatibility
        </h2>
        <p>
          Printer compatibility depends on properly installed Windows printer drivers and the
          hardware capabilities supported by your printer and host operating system.
        </p>
        <h2 className="font-heading text-lg font-semibold text-[#F5F7FA]">
          2. Interactive Demonstrations
        </h2>
        <p>
          All 3D visualizations, diagnostics panels, and simulators on this website are provided
          for product demonstration purposes.
        </p>
      </div>
    </div>
  );
};
