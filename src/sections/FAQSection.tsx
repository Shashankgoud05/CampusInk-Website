import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '@/config/data';
import { useApp } from '@/context/AppContext';

export const FAQSection: React.FC = () => {
  const { playClickTone } = useApp();
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);
  const [filter, setFilter] = useState<'all' | 'general' | 'printers' | 'sessions' | 'troubleshooting'>('all');

  const items = filter === 'all' ? FAQ_ITEMS : FAQ_ITEMS.filter((i) => i.category === filter);

  return (
    <section id="faq" className="border-t border-white/10 bg-[#05070D] py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
            Questions &amp; Answers
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-5xl">
            Frequently Asked Questions
          </h2>
        </div>

        {/* Category Filter */}
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {(['all', 'general', 'printers', 'sessions', 'troubleshooting'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize transition ${
                filter === cat
                  ? 'bg-[#00E5FF] text-[#05070D]'
                  : 'border border-white/15 bg-white/5 text-[#BFC8D6] hover:border-white/30'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Accordion */}
        <div className="mt-8 space-y-3">
          {items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="glass-panel overflow-hidden rounded-2xl transition-colors"
              >
                <button
                  type="button"
                  onClick={() => {
                    playClickTone(600);
                    setOpenId(isOpen ? null : item.id);
                  }}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="font-heading text-sm font-semibold text-[#F5F7FA] sm:text-base">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#00E5FF] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                    >
                      <div className="border-t border-white/10 px-5 py-4 text-sm leading-relaxed text-[#BFC8D6]">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
