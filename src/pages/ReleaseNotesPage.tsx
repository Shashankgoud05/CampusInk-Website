import React from 'react';
import { RELEASE_NOTES } from '@/config/data';
import { DOWNLOAD_CONFIG } from '@/config/downloads';

export const ReleaseNotesPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
      <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
        Changelog &amp; Roadmap
      </span>
      <h1 className="mt-2 font-display text-4xl font-bold text-[#F5F7FA] sm:text-5xl">
        Release Notes
      </h1>
      <p className="mt-3 text-base text-[#BFC8D6]">
        Current installer status:{' '}
        <span className="font-semibold text-[#22E6A1]">
          {DOWNLOAD_CONFIG.downloadAvailable
            ? `v${DOWNLOAD_CONFIG.currentVersion} Available (Windows EXE & Android APK)`
            : 'Download coming soon'}
        </span>
      </p>

      <div className="mt-10 space-y-6">
        {RELEASE_NOTES.map((rel) => (
          <div key={rel.version} className="glass-panel-strong rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-mono text-xl font-bold text-[#F5F7FA]">v{rel.version}</h2>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  rel.status === 'upcoming'
                    ? 'bg-[#00E5FF]/15 text-[#00E5FF]'
                    : 'bg-white/10 text-[#BFC8D6]'
                }`}
              >
                {rel.date}
              </span>
            </div>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[#BFC8D6]">
              {rel.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
