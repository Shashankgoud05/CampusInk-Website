import React from 'react';
import { Link } from 'react-router-dom';

export const AboutPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
      <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
        Our Mission
      </span>
      <h1 className="mt-2 font-display text-4xl font-bold text-[#F5F7FA] sm:text-5xl">
        About CampusInk
      </h1>
      <p className="mt-4 text-base leading-relaxed text-[#BFC8D6]">
        CampusInk was created around a simple observation: documents live on smartphones, yet most
        reliable printers on campuses, in libraries, and in offices are still tethered to desktop
        computers. Instead of forcing users to email files to themselves, plug in USB drives, or
        install yet another mobile app, CampusInk turns any Windows computer and connected printer
        into a clean, QR-driven printing station.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        {[
          { title: 'Scan.', desc: 'Dynamic per-session QR code generated on the host screen.' },
          { title: 'Upload.', desc: 'Instant mobile browser upload for PDF, JPG, and PNG files.' },
          { title: 'Print.', desc: 'Full print customization with automatic session cleanup.' },
        ].map((item) => (
          <div key={item.title} className="glass-panel rounded-2xl p-5">
            <h2 className="font-display text-xl font-bold text-[#00E5FF]">{item.title}</h2>
            <p className="mt-2 text-sm text-[#BFC8D6]">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex gap-3">
        <Link
          to="/demo"
          className="rounded-xl bg-[#2563FF] px-5 py-3 text-xs font-semibold text-[#F5F7FA]"
        >
          Try Interactive Demo
        </Link>
        <Link
          to="/contact"
          className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-xs font-semibold text-[#F5F7FA]"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
};
