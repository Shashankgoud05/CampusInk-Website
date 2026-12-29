import React, { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RefreshCw, CheckCircle2, FileText, Sliders, Printer, RotateCcw, Usb, QrCode, Smartphone } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StudioLighting } from '@/three/lighting/StudioLighting';
import { Printer3D } from '@/three/models/Printer3D';
import { Laptop3D } from '@/three/models/Laptop3D';
import { Smartphone3D } from '@/three/models/Smartphone3D';
import { QRStructure3D } from '@/three/models/QRStructure3D';
import { DataStreams3D } from '@/three/models/DataStreams3D';
import { PrintSettings } from '@/types';

const SCENES = [
  { id: 'connect', num: '01', label: 'Connect', heading: 'One connection changes everything.' },
  { id: 'generate', num: '02', label: 'Generate', heading: 'A fresh connection. Every time.' },
  { id: 'scan', num: '03', label: 'Scan', heading: 'Your phone is the remote.' },
  { id: 'upload', num: '04', label: 'Upload', heading: 'Bring your documents.' },
  { id: 'customize', num: '05', label: 'Customize', heading: 'Every detail. Under your control.' },
  { id: 'print', num: '06', label: 'Print', heading: 'From pixels to paper.' },
  { id: 'reset', num: '07', label: 'Reset', heading: 'Ready for the next person.' },
];

interface Story3DStageProps {
  activeScene: number;
  qrSeed: string;
  printSettings: PrintSettings;
  storyPrintProgress: number;
}

const StoryCameraRig: React.FC<{ activeScene: number }> = ({ activeScene }) => {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 1.2, 5.2));
  const targetLook = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    switch (activeScene) {
      case 0: // Connect -> focus laptop & USB
        targetPos.current.set(-2.4, 1.35, 3.8);
        targetLook.current.set(-1.1, 0.1, -0.3);
        break;
      case 1: // Generate -> focus laptop screen & QR
        targetPos.current.set(-1.4, 1.15, 3.1);
        targetLook.current.set(-1.3, 0.45, -0.5);
        break;
      case 2: // Scan -> phone approaching laptop QR
        targetPos.current.set(0.2, 1.1, 3.4);
        targetLook.current.set(-0.2, 0.35, 0.1);
        break;
      case 3: // Upload -> phone & data packets
        targetPos.current.set(1.6, 1.25, 3.8);
        targetLook.current.set(0.8, 0.25, 0.2);
        break;
      case 4: // Customize -> 3D document preview
        targetPos.current.set(0.4, 1.35, 4.2);
        targetLook.current.set(0.2, 0.2, 0.2);
        break;
      case 5: // Print -> close-up of printer output
        targetPos.current.set(1.2, 0.95, 3.1);
        targetLook.current.set(0.85, 0.05, 0.4);
        break;
      case 6: // Reset -> wide view
      default:
        targetPos.current.set(0, 1.5, 5.4);
        targetLook.current.set(0, 0.1, 0);
        break;
    }
  }, [activeScene]);

  useFrame((_, delta) => {
    const step = 1 - Math.exp(-delta * 3.5);
    camera.position.lerp(targetPos.current, step);
    camera.lookAt(targetLook.current);
  });

  return null;
};

const Story3DStage: React.FC<Story3DStageProps> = ({
  activeScene,
  qrSeed,
  printSettings,
  storyPrintProgress,
}) => {
  const { quality } = useApp();

  const laptopPos: [number, number, number] = [-1.5, -0.2, -0.5];
  const printerPos: [number, number, number] = [1.1, -0.2, 0.2];
  const phonePos: [number, number, number] =
    activeScene === 2 ? [-0.35, 0.45, 0.55] : [2.2, 0.45, 0.85];

  return (
    <>
      <StudioLighting quality={quality} accentColor={activeScene === 6 ? '#22E6A1' : '#00E5FF'} />
      <StoryCameraRig activeScene={activeScene} />

      <Laptop3D
        position={laptopPos}
        rotation={[0, 0.35, 0]}
        scale={0.85}
        sessionSeed={qrSeed}
        printerName="CampusInk Reference M400"
      />

      <Printer3D
        position={printerPos}
        rotation={[0, -0.3, 0]}
        scale={0.95}
        powerOn={activeScene >= 0}
        isPrinting={activeScene === 5}
        printProgress={activeScene === 5 ? storyPrintProgress : activeScene === 6 ? 0 : 0.2}
        isColorPrint={printSettings.colorMode === 'color'}
        statusColor={activeScene === 5 ? '#22E6A1' : activeScene === 6 ? '#2563FF' : '#00E5FF'}
      />

      <Smartphone3D
        position={phonePos}
        rotation={[0.05, activeScene === 2 ? -0.85 : -0.4, 0]}
        scale={0.85}
        scanningLaser={activeScene === 2}
        statusText={
          activeScene === 6
            ? 'Session Cleared'
            : activeScene === 5
            ? 'Printing Job...'
            : 'Connected via QR'
        }
      />

      {/* Floating 3D QR Structure in Scene 1 & 2 */}
      {(activeScene === 1 || activeScene === 2 || activeScene === 6) && (
        <QRStructure3D
          seed={qrSeed}
          position={[-0.85, 0.95, 0.45]}
          scale={0.72}
          assembleProgress={1}
          scanning={activeScene === 2}
        />
      )}

      {/* Data Streams & USB Cable */}
      <DataStreams3D
        phonePos={phonePos}
        laptopPos={laptopPos}
        printerPos={printerPos}
        active={activeScene >= 2 && activeScene <= 5}
        showUsbCable={activeScene >= 0}
      />

      <mesh position={[0, -1.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#05070D" roughness={0.35} metalness={0.7} />
      </mesh>
    </>
  );
};

export const ScrollStorySection: React.FC = () => {
  const { webglSupported, quality, playClickTone } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeScene, setActiveScene] = useState(0);
  const [qrSeed, setQrSeed] = useState('CI-7482-LIVE');
  const [timerSec, setTimerSec] = useState(120);
  const [uploadMode, setUploadMode] = useState<'single' | 'multi'>('multi');
  const [storyPrintProgress, setStoryPrintProgress] = useState(0);

  const [printSettings, setPrintSettings] = useState<PrintSettings>({
    paperSize: 'A4',
    orientation: 'portrait',
    colorMode: 'color',
    copies: 1,
    margins: 'normal',
    pageRangeType: 'all',
    customRange: '1-4',
    scaleMode: 'fit',
    duplex: false,
  });

  // Scroll tracking across the 7 chapters
  useEffect(() => {
    const onScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const totalScrollable = rect.height - window.innerHeight;
      if (totalScrollable <= 0) return;
      const progress = THREE.MathUtils.clamp(-rect.top / totalScrollable, 0, 0.999);
      const idx = Math.min(SCENES.length - 1, Math.floor(progress * SCENES.length));
      setActiveScene(idx);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Countdown timer for Scene 2
  useEffect(() => {
    const interval = setInterval(() => {
      setTimerSec((t) => (t <= 1 ? 120 : t - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Looping print progress when in Scene 6 (Print)
  useEffect(() => {
    if (activeScene !== 5) return;
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      const p = ((now - start) % 3400) / 3400;
      setStoryPrintProgress(p);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [activeScene]);

  const refreshQr = () => {
    playClickTone(720);
    setQrSeed(`CI-${Math.floor(1000 + Math.random() * 9000)}-QR`);
    setTimerSec(120);
  };

  const current = SCENES[activeScene];

  return (
    <section
      id="story"
      ref={containerRef}
      className="relative bg-[#05070D]"
      style={{ minHeight: '360vh' }}
    >
      {/* Sticky Viewport */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden pt-20 pb-8">
        {/* Background 3D Canvas */}
        <div className="absolute inset-0 z-0">
          {webglSupported ? (
            <Canvas
              dpr={quality === 'cinematic' ? [1, 1.75] : [1, 1.25]}
              camera={{ position: [-2.4, 1.35, 3.8], fov: 42 }}
            >
              <Suspense fallback={null}>
                <Story3DStage
                  activeScene={activeScene}
                  qrSeed={qrSeed}
                  printSettings={printSettings}
                  storyPrintProgress={storyPrintProgress}
                />
              </Suspense>
            </Canvas>
          ) : (
            <div className="h-full w-full bg-gradient-to-b from-[#05070D] via-[#0B1020] to-[#05070D]" />
          )}
        </div>

        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#05070D]/90 via-[#05070D]/35 to-transparent" />

        {/* Top Scene Stepper */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-1.5">
            {SCENES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  playClickTone(620);
                  setActiveScene(idx);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  activeScene === idx
                    ? 'bg-[#00E5FF] text-[#05070D] shadow-[0_0_16px_rgba(0,229,255,0.45)]'
                    : 'border border-white/10 bg-[#0B1020]/70 text-[#BFC8D6] hover:border-white/30'
                }`}
              >
                {s.num} {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Left Story Card */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-panel-strong max-w-lg rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
                Scene {current.num} — {current.label}
              </span>
              <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[10px] text-[#BFC8D6]">
                Demonstration Simulation
              </span>
            </div>

            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F5F7FA] sm:text-3xl">
              {current.heading}
            </h2>

            {/* Scene-Specific Interactive Controls & Info */}
            {activeScene === 0 && (
              <div className="mt-4 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-[#22E6A1]">
                  <Usb className="h-4 w-4" />
                  <span>Simulated Diagnostics (Demonstration)</span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {[
                    ['Printer Status', 'Connected'],
                    ['Connection', 'USB / Wi-Fi'],
                    ['Paper Size', 'A4'],
                    ['Color Support', 'Available'],
                    ['Queue Status', 'Ready'],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                      <div className="text-[10px] text-[#BFC8D6]">{k}</div>
                      <div className="font-semibold text-[#F5F7FA]">{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeScene === 1 && (
              <div className="mt-4 space-y-3 text-xs text-[#BFC8D6]">
                <p>
                  Each printing session receives a unique dynamic QR code ({qrSeed}) with a{' '}
                  <span className="font-mono text-[#00E5FF]">{timerSec}s</span> refresh timer.
                </p>
                <button
                  type="button"
                  onClick={refreshQr}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-3 py-1.5 font-medium text-[#00E5FF] hover:bg-[#00E5FF]/20"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Generate New Demo QR</span>
                </button>
              </div>
            )}

            {activeScene === 2 && (
              <div className="mt-4 space-y-2 text-xs text-[#BFC8D6]">
                <div className="flex items-center gap-2 text-[#22E6A1]">
                  <Smartphone className="h-4 w-4" />
                  <span>QR Authenticated • Mobile Browser Interface Ready</span>
                </div>
                <p>
                  Point any smartphone camera at the station QR code. The mobile printing portal
                  opens directly in your browser without installing an app.
                </p>
              </div>
            )}

            {activeScene === 3 && (
              <div className="mt-4 space-y-3 text-xs text-[#BFC8D6]">
                <p>Select single or multiple PDF, JPG, and PNG documents to transmit over the local network:</p>
                <div className="flex gap-2">
                  {(['single', 'multi'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setUploadMode(m)}
                      className={`rounded-lg px-3 py-1.5 font-medium capitalize ${
                        uploadMode === m
                          ? 'bg-[#2563FF] text-[#F5F7FA]'
                          : 'border border-white/10 bg-white/5 text-[#BFC8D6]'
                      }`}
                    >
                      {m === 'single' ? 'Single File (1 PDF)' : 'Multiple Files (3 Docs)'}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(uploadMode === 'single'
                    ? ['Lab_Report.pdf']
                    : ['Lab_Report.pdf', 'Schematic.png', 'Badge.jpg']
                  ).map((file) => (
                    <span
                      key={file}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-2.5 py-1 text-[11px] text-[#F5F7FA]"
                    >
                      <FileText className="h-3 w-3 text-[#00E5FF]" />
                      {file}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeScene === 4 && (
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex items-center gap-1.5 text-[#00E5FF]">
                  <Sliders className="h-3.5 w-3.5" />
                  <span>Live 3D Document Customization</span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <select
                    aria-label="Paper Size"
                    value={printSettings.paperSize}
                    onChange={(e) =>
                      setPrintSettings((s) => ({ ...s, paperSize: e.target.value as PrintSettings['paperSize'] }))
                    }
                    className="rounded-lg border border-white/15 bg-[#05070D] px-2 py-1.5 text-[#F5F7FA]"
                  >
                    <option value="A4">A4</option>
                    <option value="Letter">Letter</option>
                    <option value="Legal">Legal</option>
                    <option value="A3">A3</option>
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      setPrintSettings((s) => ({
                        ...s,
                        orientation: s.orientation === 'portrait' ? 'landscape' : 'portrait',
                      }))
                    }
                    className="rounded-lg border border-white/15 bg-white/5 px-2 py-1.5 capitalize text-[#F5F7FA]"
                  >
                    {printSettings.orientation}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setPrintSettings((s) => ({
                        ...s,
                        colorMode: s.colorMode === 'color' ? 'bw' : 'color',
                      }))
                    }
                    className={`rounded-lg border px-2 py-1.5 font-medium ${
                      printSettings.colorMode === 'color'
                        ? 'border-[#00E5FF]/50 bg-[#00E5FF]/15 text-[#00E5FF]'
                        : 'border-white/15 bg-white/5 text-[#BFC8D6]'
                    }`}
                  >
                    {printSettings.colorMode === 'color' ? 'Color' : 'Black & White'}
                  </button>

                  <select
                    aria-label="Page Range"
                    value={printSettings.pageRangeType}
                    onChange={(e) =>
                      setPrintSettings((s) => ({
                        ...s,
                        pageRangeType: e.target.value as PrintSettings['pageRangeType'],
                      }))
                    }
                    className="rounded-lg border border-white/15 bg-[#05070D] px-2 py-1.5 text-[#F5F7FA]"
                  >
                    <option value="all">All Pages</option>
                    <option value="odd">Odd Pages</option>
                    <option value="even">Even Pages</option>
                    <option value="custom">Custom</option>
                  </select>

                  <select
                    aria-label="Scale Mode"
                    value={printSettings.scaleMode}
                    onChange={(e) =>
                      setPrintSettings((s) => ({
                        ...s,
                        scaleMode: e.target.value as PrintSettings['scaleMode'],
                      }))
                    }
                    className="rounded-lg border border-white/15 bg-[#05070D] px-2 py-1.5 text-[#F5F7FA]"
                  >
                    <option value="fit">Fit to Page</option>
                    <option value="actual">Actual Size</option>
                    <option value="printable">Printable Area</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setPrintSettings((s) => ({ ...s, duplex: !s.duplex }))}
                    className={`rounded-lg border px-2 py-1.5 ${
                      printSettings.duplex
                        ? 'border-[#22E6A1]/50 bg-[#22E6A1]/15 text-[#22E6A1]'
                        : 'border-white/15 bg-white/5 text-[#BFC8D6]'
                    }`}
                  >
                    {printSettings.duplex ? 'Duplex: On' : 'Duplex: Off'}
                  </button>
                </div>
              </div>
            )}

            {activeScene === 5 && (
              <div className="mt-4 space-y-2 text-xs text-[#BFC8D6]">
                <div className="flex items-center gap-2 text-[#22E6A1]">
                  <Printer className="h-4 w-4" />
                  <span>Spooling & Imaging ({Math.round(storyPrintProgress * 100)}%)</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-[#22E6A1]"
                    style={{ width: `${Math.round(storyPrintProgress * 100)}%` }}
                  />
                </div>
                <p>
                  Feed rollers engage, print carriage sweeps across the sheet, and the finished
                  document emerges cleanly into the output tray.
                </p>
              </div>
            )}

            {activeScene === 6 && (
              <div className="mt-4 space-y-2 text-xs text-[#BFC8D6]">
                <div className="flex items-center gap-2 text-[#00E5FF]">
                  <RotateCcw className="h-4 w-4" />
                  <span>Automatic Session Cleanup Complete</span>
                </div>
                <p>
                  Temporary files are cleared, the previous mobile session disconnects, and a fresh
                  QR code is generated so the station is ready for the next person.
                </p>
                <div className="flex items-center gap-2 pt-1 text-[#22E6A1]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Standby Mode Active</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-4 text-xs text-[#BFC8D6]/70 sm:px-6 lg:px-8">
          <span className="flex items-center gap-1.5">
            <QrCode className="h-3.5 w-3.5 text-[#00E5FF]" />
            <span>Scroll to advance through all 7 stages</span>
          </span>
          <span>{activeScene + 1} / {SCENES.length}</span>
        </div>
      </div>
    </section>
  );
};
