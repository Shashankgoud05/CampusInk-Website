import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Layers, Cpu, ShieldCheck } from 'lucide-react';

export const DocumentationPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
      <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
        Technical Reference
      </span>
      <h1 className="mt-2 font-display text-4xl font-bold text-[#F5F7FA] sm:text-5xl">
        Documentation
      </h1>
      <p className="mt-3 text-base text-[#BFC8D6]">
        Architecture overview of the CampusInk Desktop Station, QR session lifecycle, and mobile
        browser printing workflow.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="glass-panel-strong rounded-2xl p-6">
          <Cpu className="h-6 w-6 text-[#00E5FF]" />
          <h2 className="mt-3 font-heading text-lg font-bold text-[#F5F7FA]">
            1. Standalone Desktop Architecture
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#BFC8D6]">
            The Windows desktop application runs in its own independent native window—without
            launching Google Chrome—and interfaces directly with the Windows print spooler.
          </p>
        </div>

        <div className="glass-panel-strong rounded-2xl p-6">
          <Layers className="h-6 w-6 text-[#2563FF]" />
          <h2 className="mt-3 font-heading text-lg font-bold text-[#F5F7FA]">
            2. Session Lifecycle &amp; Cleanup
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#BFC8D6]">
            Each printing session generates a temporary QR code. Once a job completes or the timer
            expires, temporary uploaded files are cleared and a fresh QR code is issued.
          </p>
        </div>

        <div className="glass-panel-strong rounded-2xl p-6">
          <BookOpen className="h-6 w-6 text-[#7957FF]" />
          <h2 className="mt-3 font-heading text-lg font-bold text-[#F5F7FA]">
            3. Supported File Formats
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#BFC8D6]">
            Mobile users can upload single or multiple PDF, JPG, and PNG documents directly from
            their smartphone browser with live print option customization.
          </p>
        </div>

        <div className="glass-panel-strong rounded-2xl p-6">
          <ShieldCheck className="h-6 w-6 text-[#22E6A1]" />
          <h2 className="mt-3 font-heading text-lg font-bold text-[#F5F7FA]">
            4. Local Separation of Systems
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#BFC8D6]">
            The public CampusInk website and the local desktop printing station are completely
            separate systems. Private printing documents are never stored in the website database.
          </p>
        </div>
      </div>

      <div className="mt-10 flex gap-3">
        <Link
          to="/installation-guide"
          className="rounded-xl bg-[#2563FF] px-5 py-3 text-xs font-semibold text-[#F5F7FA]"
        >
          Read Installation Guide
        </Link>
        <Link
          to="/troubleshooting"
          className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-xs font-semibold text-[#F5F7FA]"
        >
          View Troubleshooting
        </Link>
      </div>
    </div>
  );
};
