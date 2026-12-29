import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-white/10 bg-[#05070D] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <img src="/icons/campusink-icon.png" alt="CampusInk" className="h-9 w-9 rounded-lg object-contain" />
              <span className="font-display text-xl font-bold text-[#F5F7FA]">
                Campus<span className="text-[#00E5FF]">Ink</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-[#BFC8D6]">
              Your documents. Any printer. One scan. Turn any compatible Windows computer and
              printer into a smart, QR-connected printing station.
            </p>
          </div>

          <div>
            <h3 className="font-heading text-xs font-semibold tracking-wider text-[#F5F7FA] uppercase">
              Product
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#BFC8D6]">
              <li><Link to="/features" className="hover:text-[#00E5FF]">Features</Link></li>
              <li><Link to="/demo" className="hover:text-[#00E5FF]">Interactive Demo</Link></li>
              <li><Link to="/compatibility" className="hover:text-[#00E5FF]">Compatibility</Link></li>
              <li><Link to="/download" className="hover:text-[#00E5FF]">Download</Link></li>
              <li><Link to="/release-notes" className="hover:text-[#00E5FF]">Release Notes</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-xs font-semibold tracking-wider text-[#F5F7FA] uppercase">
              Resources
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#BFC8D6]">
              <li><Link to="/installation-guide" className="hover:text-[#00E5FF]">Installation Guide</Link></li>
              <li><Link to="/documentation" className="hover:text-[#00E5FF]">Documentation</Link></li>
              <li><Link to="/troubleshooting" className="hover:text-[#00E5FF]">Troubleshooting</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-xs font-semibold tracking-wider text-[#F5F7FA] uppercase">
              Company & Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#BFC8D6]">
              <li><Link to="/about" className="hover:text-[#00E5FF]">About CampusInk</Link></li>
              <li><Link to="/contact" className="hover:text-[#00E5FF]">Contact</Link></li>
              <li><Link to="/privacy" className="hover:text-[#00E5FF]">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#00E5FF]">Terms of Use</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#BFC8D6]/80 sm:flex-row">
          <p>© {new Date().getFullYear()} CampusInk. Universal Smart Printing Ecosystem.</p>
          <p>Scan. Upload. Print. • Windows 10 / 11 (64-bit) Host Station</p>
        </div>
      </div>
    </footer>
  );
};
