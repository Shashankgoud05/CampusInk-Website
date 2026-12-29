import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Download, ArrowDownRight, Play, CheckCircle2, QrCode, Monitor, Smartphone } from 'lucide-react';
import { HeroCanvas } from '@/three/scenes/HeroCanvas';
import { useApp } from '@/context/AppContext';

export const HeroSection: React.FC = () => {
  const { playClickTone } = useApp();
  const [isPrinting, setIsPrinting] = useState(false);
  const [printProgress, setPrintProgress] = useState(0);
  const [headlineIndex, setHeadlineIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeadlineIndex((i) => (i === 0 ? 1 : 0));
    }, 5200);
    return () => clearInterval(timer);
  }, []);

  const triggerDemoPrint = () => {
    if (isPrinting) return;
    playClickTone(820);
    setIsPrinting(true);
    setPrintProgress(0);

    const start = performance.now();
    const duration = 3200;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setPrintProgress(p);
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          setIsPrinting(false);
        }, 1200);
      }
    };
    requestAnimationFrame(step);
  };

  const scrollToStory = () => {
    playClickTone(640);
    document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full overflow-hidden bg-[#05070D] pt-24 pb-16"
    >
      {/* Interactive 3D Environment Layer */}
      <div className="absolute inset-0 z-0">
        <HeroCanvas isPrinting={isPrinting} printProgress={printProgress} />
      </div>

      {/* Subtle radial vignette for text legibility */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#05070D]/90 via-[#05070D]/45 to-transparent" />

      {/* Foreground Hero Content */}
      <div className="relative z-20 mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl flex-col justify-between px-4 sm:px-6 lg:px-8">
        <div className="mt-8 max-w-2xl lg:mt-14">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/30 bg-[#0B1020]/80 px-3.5 py-1.5 text-xs font-medium text-[#00E5FF] backdrop-blur-md"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#22E6A1]" />
            <span>Universal Smart Printing Ecosystem</span>
          </motion.div>

          <div className="mt-6 min-h-[128px] sm:min-h-[168px]">
            {headlineIndex === 0 ? (
              <motion.h1
                key="h1-a"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="font-display text-5xl font-bold leading-[0.95] tracking-tight text-[#F5F7FA] sm:text-7xl lg:text-[5.25rem]"
              >
                PRINTING.
                <br />
                <span className="text-gradient-cyan">REIMAGINED.</span>
              </motion.h1>
            ) : (
              <motion.h1
                key="h1-b"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="font-display text-5xl font-bold leading-[0.95] tracking-tight text-[#F5F7FA] sm:text-7xl lg:text-[5.25rem]"
              >
                SCAN.
                <br />
                UPLOAD. <span className="text-gradient-cyan">PRINT.</span>
              </motion.h1>
            )}
          </div>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#BFC8D6] sm:text-lg">
            Transform any compatible computer and printer into a smart, connected printing station.
            Scan a QR code and print directly from your smartphone browser—no mobile app required.
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              to="/download"
              onClick={() => playClickTone(760)}
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#2563FF] px-6 py-3.5 text-sm font-semibold text-[#F5F7FA] shadow-[0_0_32px_rgba(37,99,255,0.45)] transition hover:scale-[1.02] hover:bg-[#3B76FF] active:scale-[0.99]"
            >
              <Download className="h-4 w-4" />
              <span>Download for Windows</span>
            </Link>

            <button
              type="button"
              onClick={scrollToStory}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0B1020]/70 px-5 py-3.5 text-sm font-semibold text-[#F5F7FA] backdrop-blur-md transition hover:border-[#00E5FF]/50 hover:bg-[#0B1020]"
            >
              <span>Explore the Experience</span>
              <ArrowDownRight className="h-4 w-4 text-[#00E5FF]" />
            </button>

            <button
              type="button"
              onClick={triggerDemoPrint}
              disabled={isPrinting}
              className="inline-flex items-center gap-2 rounded-xl border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-5 py-3.5 text-sm font-semibold text-[#00E5FF] transition hover:bg-[#00E5FF]/20 disabled:opacity-60"
            >
              <Play className="h-4 w-4" />
              <span>{isPrinting ? `Printing (${Math.round(printProgress * 100)}%)` : 'Try Printing'}</span>
            </button>
          </div>

          {/* Key Specs Row */}
          <div className="mt-10 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: Monitor, label: 'Windows 10 / 11' },
              { icon: CheckCircle2, label: '64-bit App' },
              { icon: Smartphone, label: 'No Mobile App' },
              { icon: QrCode, label: 'QR Connectivity' },
            ].map((item) => (
              <div
                key={item.label}
                className="glass-panel flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#BFC8D6]"
              >
                <item.icon className="h-3.5 w-3.5 shrink-0 text-[#00E5FF]" />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Drag Hint */}
        <div className="mt-10 flex items-center justify-between text-xs text-[#BFC8D6]/75">
          <span>Interactive 3D Lab • Drag to orbit the printer</span>
          <span className="hidden sm:inline">Scroll to begin the 7-stage walkthrough</span>
        </div>
      </div>
    </section>
  );
};
