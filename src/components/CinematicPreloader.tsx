import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { generateQRMatrix } from '@/utils/qrMatrix';

const PRELOADER_QR = generateQRMatrix('CAMPUSINK-BOOT-SEQUENCE', 15);

export const CinematicPreloader: React.FC = () => {
  const { introCompleted, markIntroCompleted, prefersReducedMotion } = useApp();
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<'particles' | 'scan' | 'logo' | 'printer' | 'done'>('particles');

  useEffect(() => {
    if (introCompleted || prefersReducedMotion) {
      markIntroCompleted();
      return;
    }

    const start = performance.now();
    const totalDuration = 3400; // ~3.4s cinematic sequence

    let rafId = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / totalDuration) * 100));
      setProgress(pct);

      if (pct < 38) setStage('particles');
      else if (pct < 62) setStage('scan');
      else if (pct < 84) setStage('logo');
      else if (pct < 100) setStage('printer');
      else {
        setStage('done');
        markIntroCompleted();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [introCompleted, markIntroCompleted, prefersReducedMotion]);

  if (introCompleted) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#05070D] px-6"
        aria-label="CampusInk Loading Sequence"
      >
        {/* Skip Intro */}
        <button
          type="button"
          onClick={markIntroCompleted}
          className="absolute right-6 top-6 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-[#BFC8D6] transition hover:border-[#00E5FF]/60 hover:text-[#F5F7FA]"
        >
          Skip Intro
        </button>

        {/* Central Animated Sequence */}
        <div className="relative flex h-56 w-56 items-center justify-center">
          {/* Ambient radial glow */}
          <div className="pointer-events-none absolute inset-0 rounded-full bg-[#00E5FF]/10 blur-3xl" />

          {/* Stage 1 & 2: Particle QR + Scanning Beam */}
          {(stage === 'particles' || stage === 'scan') && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="relative grid grid-cols-15 gap-1 rounded-2xl border border-[#00E5FF]/25 bg-[#0B1020]/80 p-4"
              style={{ gridTemplateColumns: `repeat(${PRELOADER_QR.length}, minmax(0, 1fr))` }}
            >
              {PRELOADER_QR.flatMap((row, r) =>
                row.map((cell, c) => (
                  <motion.span
                    key={`${r}-${c}`}
                    initial={{
                      opacity: 0,
                      x: ((r * 7 + c * 11) % 30) - 15,
                      y: ((r * 13 + c * 5) % 30) - 15,
                    }}
                    animate={{
                      opacity: cell ? 1 : 0.08,
                      x: 0,
                      y: 0,
                    }}
                    transition={{ duration: 0.7, delay: (r + c) * 0.015 }}
                    className={`h-2 w-2 rounded-[2px] ${
                      cell ? 'bg-[#00E5FF] shadow-[0_0_8px_rgba(0,229,255,0.7)]' : 'bg-white/10'
                    }`}
                  />
                ))
              )}

              {stage === 'scan' && (
                <motion.div
                  initial={{ top: '8%' }}
                  animate={{ top: ['8%', '88%', '8%'] }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute left-2 right-2 h-0.5 bg-[#22E6A1] shadow-[0_0_16px_#22E6A1]"
                />
              )}
            </motion.div>
          )}

          {/* Stage 3 & 4: CampusInk Logo + Printer Emergence */}
          {(stage === 'logo' || stage === 'printer') && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-4"
            >
              <img
                src="/icons/campusink-icon.png"
                alt="CampusInk Logo"
                className="h-24 w-24 rounded-2xl object-contain drop-shadow-[0_0_28px_rgba(37,99,255,0.5)]"
              />
              <div className="flex items-center gap-2 text-xs font-medium tracking-[0.22em] text-[#00E5FF] uppercase">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#22E6A1]" />
                {stage === 'printer' ? 'Initializing Print Station' : 'Scan. Upload. Print.'}
              </div>
            </motion.div>
          )}
        </div>

        {/* Genuine Progress Bar + Percentage */}
        <div className="mt-10 w-64">
          <div className="mb-2 flex items-center justify-between text-xs text-[#BFC8D6]">
            <span className="font-heading tracking-wide text-[#F5F7FA]">CampusInk</span>
            <span className="font-mono text-[#00E5FF]">{progress}%</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2563FF] via-[#00E5FF] to-[#22E6A1] transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
