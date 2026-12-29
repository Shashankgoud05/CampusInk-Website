import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Search, Info } from 'lucide-react';
import { COMPATIBLE_MANUFACTURERS, PRINTER_SHOWROOM_TYPES } from '@/config/data';
import { useApp } from '@/context/AppContext';
import { StudioLighting } from '@/three/lighting/StudioLighting';
import { Printer3D } from '@/three/models/Printer3D';

export const CompatibilitySection: React.FC = () => {
  const { quality, webglSupported, playClickTone } = useApp();
  const [selectedTypeId, setSelectedTypeId] = useState(PRINTER_SHOWROOM_TYPES[0].id);
  const [searchQuery, setSearchQuery] = useState('');

  const activeType =
    PRINTER_SHOWROOM_TYPES.find((t) => t.id === selectedTypeId) ?? PRINTER_SHOWROOM_TYPES[0];

  const filteredBrands = COMPATIBLE_MANUFACTURERS.filter((b) =>
    b.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <section id="compatibility" className="border-t border-white/10 bg-[#05070D] py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
            Universal Printer Showroom
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-5xl">
            One platform.
            <br />
            <span className="text-gradient-cyan">Multiple printers.</span>
          </h2>
          <p className="mt-3 text-sm text-[#BFC8D6] sm:text-base">
            Switch between original unbranded 3D hardware profiles representing the printer classes
            CampusInk bridges through Windows printer drivers.
          </p>
        </div>

        {/* Showroom Switcher + 3D Stage */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="relative h-[400px] overflow-hidden rounded-3xl border border-white/10 bg-[#0B1020]/50 lg:col-span-7 sm:h-[460px]">
            {webglSupported ? (
              <Canvas
                dpr={quality === 'cinematic' ? [1, 1.5] : [1, 1.2]}
                camera={{ position: [2.4, 1.6, 3.8], fov: 40 }}
              >
                <Suspense fallback={null}>
                  <StudioLighting quality={quality} accentColor={activeType.accent} />
                  <Printer3D
                    position={[0, -0.15, 0]}
                    scale={activeType.scale}
                    statusColor={activeType.accent}
                  />
                  <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.8} />
                </Suspense>
              </Canvas>
            ) : (
              <div className="flex h-full items-center justify-center p-6 text-sm text-[#BFC8D6]">
                {activeType.label}
              </div>
            )}

            <div className="glass-panel-strong absolute bottom-4 left-4 right-4 rounded-2xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-lg font-bold text-[#F5F7FA]">
                  {activeType.label}
                </h3>
                <span className="rounded-full bg-white/10 px-3 py-0.5 text-xs text-[#00E5FF]">
                  {activeType.connection}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#BFC8D6]">{activeType.summary}</p>
            </div>
          </div>

          {/* Right: Class Selector + Driver Search */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div>
              <div className="grid grid-cols-2 gap-2">
                {PRINTER_SHOWROOM_TYPES.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => {
                      playClickTone(650);
                      setSelectedTypeId(type.id);
                    }}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${
                      type.id === selectedTypeId
                        ? 'border-[#00E5FF]/60 bg-[#00E5FF]/15 text-[#F5F7FA]'
                        : 'border-white/10 bg-[#0B1020]/50 text-[#BFC8D6] hover:border-white/25'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Compatibility Search & Honest Driver Notice */}
            <div className="glass-panel rounded-2xl p-5">
              <label className="text-xs font-semibold text-[#F5F7FA]">
                Check Manufacturer / Driver Support
              </label>
              <div className="relative mt-2">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#BFC8D6]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Canon, HP, Epson, Brother..."
                  className="w-full rounded-xl border border-white/15 bg-[#05070D] py-2 pl-9 pr-3 text-xs text-[#F5F7FA] placeholder-[#BFC8D6]/50 focus:border-[#00E5FF] focus:outline-none"
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {filteredBrands.map((brand) => (
                  <span
                    key={brand}
                    className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-[#BFC8D6]"
                  >
                    {brand}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#2563FF]/30 bg-[#2563FF]/10 p-3 text-[11px] leading-relaxed text-[#BFC8D6]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#00E5FF]" />
                <span>
                  Compatibility depends on installed Windows printer drivers and the hardware
                  capabilities exposed by each device. CampusInk does not claim physical testing on
                  every individual printer model.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
