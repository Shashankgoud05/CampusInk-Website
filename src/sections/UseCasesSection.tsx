import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, BookOpen, Cpu, Copy, Briefcase, GraduationCap, MapPin, Home } from 'lucide-react';
import { USE_CASES } from '@/config/data';

const ICONS = [Building2, BookOpen, Cpu, Copy, Briefcase, GraduationCap, MapPin, Home];

export const UseCasesSection: React.FC = () => {
  const [activeId, setActiveId] = useState(USE_CASES[0].id);
  const active = USE_CASES.find((u) => u.id === activeId) ?? USE_CASES[0];

  return (
    <section id="use-cases" className="border-t border-white/10 bg-[#05070D] py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
              Built for Every Environment
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-5xl">
              One ecosystem. Endless spaces.
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#BFC8D6]">
            Designed for students, faculty, businesses, and everyday users who need frictionless
            printing without sharing cables or installing mobile apps.
          </p>
        </div>

        {/* Interactive Environment Switcher */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:col-span-7 lg:grid-cols-2">
            {USE_CASES.map((uc, idx) => {
              const Icon = ICONS[idx % ICONS.length];
              const isSelected = uc.id === activeId;
              return (
                <button
                  key={uc.id}
                  type="button"
                  onClick={() => setActiveId(uc.id)}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-[#00E5FF]/60 bg-[#0B1020]'
                      : 'border-white/10 bg-[#0B1020]/35 hover:border-white/25'
                  }`}
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${uc.accent}1A`, color: uc.accent }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-heading text-sm font-semibold text-[#F5F7FA]">
                      {uc.title}
                    </div>
                    <div className="text-[11px] text-[#BFC8D6]/80">{uc.environment}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="glass-panel-strong flex flex-col justify-between rounded-3xl p-8 lg:col-span-5"
          >
            <div>
              <span
                className="inline-block rounded-full px-3 py-1 font-mono text-xs font-semibold uppercase"
                style={{ backgroundColor: `${active.accent}1F`, color: active.accent }}
              >
                {active.environment}
              </span>
              <h3 className="mt-4 font-display text-3xl font-bold text-[#F5F7FA]">
                {active.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-[#BFC8D6]">{active.subtitle}</p>
            </div>

            <div className="mt-8 space-y-2 border-t border-white/10 pt-5 text-xs text-[#BFC8D6]">
              <div className="flex justify-between">
                <span>Mobile App Required</span>
                <span className="font-semibold text-[#22E6A1]">None (Browser QR)</span>
              </div>
              <div className="flex justify-between">
                <span>Session Cleanup</span>
                <span className="font-semibold text-[#00E5FF]">Automatic</span>
              </div>
              <div className="flex justify-between">
                <span>Host Station</span>
                <span className="font-semibold text-[#F5F7FA]">Windows 10 / 11 (64-bit)</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
