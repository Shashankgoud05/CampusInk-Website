import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 pt-24 text-center">
      <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
        Error 404
      </span>
      <h1 className="mt-2 font-display text-5xl font-bold text-[#F5F7FA] sm:text-7xl">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm text-[#BFC8D6]">
        The requested route does not exist in the CampusInk ecosystem. Return to the main showroom
        or explore the interactive demo.
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#2563FF] px-5 py-3 text-xs font-semibold text-[#F5F7FA]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
        <Link
          to="/demo"
          className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-xs font-semibold text-[#F5F7FA]"
        >
          Interactive Demo
        </Link>
      </div>
    </div>
  );
};
