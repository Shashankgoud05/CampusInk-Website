import React from 'react';
import { Link } from 'react-router-dom';
import { Monitor, Usb, QrCode, Smartphone, CheckCircle2 } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    icon: Monitor,
    title: 'Install CampusInk on Windows 10 / 11 (64-bit)',
    detail:
      'Download the standalone Windows installer when available and run Setup. CampusInk launches in its own independent desktop window without opening Google Chrome.',
  },
  {
    step: '02',
    icon: Usb,
    title: 'Connect & Verify Your Printer',
    detail:
      'Connect your printer via USB or local Wi-Fi/Ethernet and ensure its official Windows driver is installed in Windows Settings > Printers & scanners.',
  },
  {
    step: '03',
    icon: QrCode,
    title: 'Start a Printing Station Session',
    detail:
      'Select your active printer inside CampusInk. The desktop station displays live diagnostics and generates a unique session QR code.',
  },
  {
    step: '04',
    icon: Smartphone,
    title: 'Scan, Upload & Print from Any Phone',
    detail:
      'Connect your smartphone to the same local network, scan the QR code with your phone camera, upload PDF/JPG/PNG files in your mobile browser, customize print settings, and print.',
  },
];

export const InstallationGuidePage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
      <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
        Setup &amp; Onboarding
      </span>
      <h1 className="mt-2 font-display text-4xl font-bold text-[#F5F7FA] sm:text-5xl">
        Installation Guide
      </h1>
      <p className="mt-3 text-base text-[#BFC8D6]">
        Set up a Windows computer and any compatible printer as a CampusInk smart printing station
        in minutes.
      </p>

      <div className="mt-10 space-y-5">
        {STEPS.map((s) => (
          <div key={s.step} className="glass-panel-strong flex gap-5 rounded-2xl p-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#00E5FF]/15 text-[#00E5FF]">
              <s.icon className="h-6 w-6" />
            </div>
            <div>
              <div className="font-mono text-xs text-[#00E5FF]">STEP {s.step}</div>
              <h2 className="mt-1 font-heading text-xl font-bold text-[#F5F7FA]">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#BFC8D6]">{s.detail}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#22E6A1]/30 bg-[#22E6A1]/10 p-6">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-6 w-6 text-[#22E6A1]" />
          <div>
            <div className="font-semibold text-[#F5F7FA]">Ready to test the workflow?</div>
            <div className="text-xs text-[#BFC8D6]">
              Try our browser-based Interactive Demo or review Troubleshooting tips.
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <Link
            to="/demo"
            className="rounded-xl bg-[#2563FF] px-4 py-2.5 text-xs font-semibold text-[#F5F7FA]"
          >
            Open Interactive Demo
          </Link>
          <Link
            to="/troubleshooting"
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-[#F5F7FA]"
          >
            Troubleshooting
          </Link>
        </div>
      </div>
    </div>
  );
};
