import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Layers, Minimize2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StudioLighting } from '@/three/lighting/StudioLighting';
import { Printer3D, PRINTER_EXPLODED_PARTS, PrinterPartInfo } from '@/three/models/Printer3D';

export const ExplodedPrinterSection: React.FC = () => {
  const { quality, webglSupported, playClickTone } = useApp();
  const [explodeFactor, setExplodeFactor] = useState(0.85);
  const [selectedPart, setSelectedPart] = useState<PrinterPartInfo | null>(
    PRINTER_EXPLODED_PARTS[3]
  );

  const isExploded = explodeFactor > 0.4;

  return (
    <section
      id="exploded-view"
      className="relative border-t border-white/10 bg-[#05070D] py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
              Hardware Architecture
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-5xl">
              Explore the technology inside.
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-[#BFC8D6] sm:text-base">
              Inspect every mechanical and electronic subsystem. Toggle between assembled and
              exploded views, drag to rotate 360°, and click any hotspot to examine its role.
            </p>
          </div>

          {/* Assemble / Explode Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playClickTone(660);
                setExplodeFactor(isExploded ? 0 : 0.9);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-4 py-2.5 text-xs font-semibold text-[#00E5FF] transition hover:bg-[#00E5FF]/20"
            >
              {isExploded ? <Minimize2 className="h-4 w-4" /> : <Layers className="h-4 w-4" />}
              <span>{isExploded ? 'Assemble Printer' : 'Explode View'}</span>
            </button>

            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0B1020] px-3 py-2">
              <span className="text-[11px] text-[#BFC8D6]">Spread</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={explodeFactor}
                onChange={(e) => setExplodeFactor(parseFloat(e.target.value))}
                aria-label="Explode spread slider"
                className="h-1.5 w-24 accent-[#00E5FF]"
              />
            </div>
          </div>
        </div>

        {/* 3D Canvas + Component Inspector */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="relative h-[460px] overflow-hidden rounded-2xl border border-white/10 bg-[#0B1020]/50 lg:col-span-8 sm:h-[540px]">
            {webglSupported ? (
              <Canvas
                dpr={quality === 'cinematic' ? [1, 1.75] : [1, 1.25]}
                camera={{ position: [3.2, 2.2, 4.4], fov: 42 }}
              >
                <Suspense fallback={null}>
                  <StudioLighting quality={quality} />
                  <Printer3D
                    position={[0, -0.1, 0]}
                    explodeFactor={explodeFactor}
                    selectedPartId={selectedPart?.id ?? null}
                    onSelectPart={setSelectedPart}
                    showHotspots={true}
                  />
                  <OrbitControls enableZoom={true} minDistance={3.2} maxDistance={8} enablePan={false} />
                </Suspense>
              </Canvas>
            ) : (
              <div className="flex h-full items-center justify-center p-6 text-center text-sm text-[#BFC8D6]">
                3D Exploded View requires WebGL. Select any component on the right to inspect its specifications.
              </div>
            )}

            <div className="pointer-events-none absolute bottom-4 left-4 rounded-lg bg-[#05070D]/80 px-3 py-1.5 text-[11px] text-[#BFC8D6] backdrop-blur-md">
              Drag to rotate • Scroll to zoom • Click hotspots
            </div>
          </div>

          {/* Component Details & List */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-4">
            <div className="glass-panel-strong rounded-2xl p-5">
              <span className="font-mono text-[11px] text-[#00E5FF] uppercase">
                Selected Subsystem
              </span>
              <h3 className="mt-1 font-heading text-xl font-bold text-[#F5F7FA]">
                {selectedPart ? selectedPart.label : 'Select a Component'}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#BFC8D6]">
                {selectedPart
                  ? selectedPart.description
                  : 'Click any glowing hotspot on the 3D printer or pick a subsystem below.'}
              </p>
            </div>

            <div className="glass-panel max-h-[340px] space-y-1.5 overflow-y-auto rounded-2xl p-3">
              {PRINTER_EXPLODED_PARTS.map((part) => {
                const active = selectedPart?.id === part.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => {
                      playClickTone(640);
                      setSelectedPart(part);
                      if (explodeFactor < 0.5) setExplodeFactor(0.85);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                      active
                        ? 'bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/40'
                        : 'text-[#BFC8D6] hover:bg-white/5 hover:text-[#F5F7FA]'
                    }`}
                  >
                    <span>{part.label}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
