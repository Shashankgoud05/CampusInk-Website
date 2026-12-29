import React, { Suspense, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { QrCode, Smartphone, Printer, RotateCcw, CheckCircle2, FileText, Play, Eye, X } from 'lucide-react';
import { DEMO_DOCUMENTS, DEMO_PRINTERS } from '@/config/data';
import { PrintSettings } from '@/types';
import { generateQRMatrix } from '@/utils/qrMatrix';
import { useApp } from '@/context/AppContext';
import { StudioLighting } from '@/three/lighting/StudioLighting';
import { Printer3D } from '@/three/models/Printer3D';

export const InteractiveDemoSection: React.FC = () => {
  const { quality, webglSupported, playClickTone } = useApp();
  const [selectedPrinterId, setSelectedPrinterId] = useState(DEMO_PRINTERS[0].id);
  const [qrSeed, setQrSeed] = useState('CI-DEMO-1024');
  const [scanned, setScanned] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState(DEMO_DOCUMENTS[0].id);
  const [isPrinting, setIsPrinting] = useState(false);
  const [printProgress, setPrintProgress] = useState(0);
  const [printCompleted, setPrintCompleted] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [settings, setSettings] = useState<PrintSettings>({
    paperSize: 'A4',
    orientation: 'portrait',
    colorMode: 'color',
    copies: 1,
    margins: 'normal',
    pageRangeType: 'all',
    customRange: '1-3',
    scaleMode: 'fit',
    duplex: false,
  });

  const printer = DEMO_PRINTERS.find((p) => p.id === selectedPrinterId) ?? DEMO_PRINTERS[0];
  const doc = DEMO_DOCUMENTS.find((d) => d.id === selectedDocId) ?? DEMO_DOCUMENTS[0];
  const qrMatrix = useMemo(() => generateQRMatrix(qrSeed, 21), [qrSeed]);

  const paperMmMap: Record<PrintSettings['paperSize'], [number, number]> = {
    A4: [210, 297],
    Letter: [216, 279],
    Legal: [216, 356],
    A3: [297, 420],
  };
  const [rawW, rawH] = paperMmMap[settings.paperSize] || [210, 297];
  const sheetWMm = settings.orientation === 'landscape' ? rawH : rawW;
  const sheetHMm = settings.orientation === 'landscape' ? rawW : rawH;
  const thumbScale = 86 / 420;
  const modalScale = 270 / 420;

  const handleGenerateQr = () => {
    playClickTone(680);
    setQrSeed(`CI-DEMO-${Math.floor(1000 + Math.random() * 9000)}`);
    setScanned(false);
    setPrintCompleted(false);
  };

  const handleSimulateScan = () => {
    playClickTone(780);
    setScanned(true);
    setPrintCompleted(false);
  };

  const handleStartPrint = () => {
    if (!scanned || isPrinting) return;
    playClickTone(860);
    setIsPrinting(true);
    setPrintCompleted(false);
    setPrintProgress(0);

    const start = performance.now();
    const duration = 3000;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setPrintProgress(p);
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        setIsPrinting(false);
        setPrintCompleted(true);
      }
    };
    requestAnimationFrame(step);
  };

  const handleReset = () => {
    playClickTone(520);
    setScanned(false);
    setIsPrinting(false);
    setPrintProgress(0);
    setPrintCompleted(false);
    setQrSeed(`CI-DEMO-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  return (
    <section id="interactive-demo" className="border-t border-white/10 bg-[#05070D] py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3 py-1 font-mono text-xs font-semibold text-[#00E5FF] uppercase">
              Interactive Demo • Frontend Simulator
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-5xl">
              Experience the full workflow.
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#BFC8D6] sm:text-base">
              Test the complete CampusInk station-to-smartphone flow right in your browser. This is
              a frontend simulation—no real printer is connected and no files are uploaded.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-[#F5F7FA] transition hover:border-[#00E5FF]/50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Session</span>
          </button>
        </div>

        {/* Simulator Grid: Laptop Station | Smartphone Browser | 3D Printer Output */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* 1. LAPTOP DESKTOP STATION */}
          <div className="glass-panel-strong flex flex-col justify-between rounded-2xl p-5 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-heading text-sm font-semibold text-[#F5F7FA]">
                  1. Windows Desktop Station
                </span>
                <span className="rounded-full bg-[#22E6A1]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#22E6A1]">
                  {printer.status}
                </span>
              </div>

              {/* Select Printer */}
              <label className="mt-4 block text-xs font-medium text-[#BFC8D6]">
                Demonstration Printer
              </label>
              <select
                value={selectedPrinterId}
                onChange={(e) => setSelectedPrinterId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#05070D] px-3 py-2 text-xs text-[#F5F7FA]"
              >
                {DEMO_PRINTERS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.connection})
                  </option>
                ))}
              </select>

              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-lg bg-white/5 px-2.5 py-2">
                  <span className="text-[#BFC8D6]">Color: </span>
                  <span className="font-semibold text-[#F5F7FA]">
                    {printer.supportsColor ? 'Available' : 'Mono Only'}
                  </span>
                </div>
                <div className="rounded-lg bg-white/5 px-2.5 py-2">
                  <span className="text-[#BFC8D6]">Duplex: </span>
                  <span className="font-semibold text-[#F5F7FA]">
                    {printer.supportsDuplex ? 'Supported' : 'Manual'}
                  </span>
                </div>
              </div>

              {/* QR Display */}
              <div className="mt-5 flex flex-col items-center rounded-xl border border-white/10 bg-[#05070D] p-4">
                <div
                  className="grid gap-0.5 rounded-lg bg-[#F5F7FA] p-2.5"
                  style={{ gridTemplateColumns: `repeat(${qrMatrix.length}, minmax(0, 1fr))` }}
                >
                  {qrMatrix.flatMap((row, r) =>
                    row.map((cell, c) => (
                      <span
                        key={`${r}-${c}`}
                        className={`h-2 w-2 ${cell ? 'bg-[#05070D]' : 'bg-transparent'}`}
                      />
                    ))
                  )}
                </div>
                <span className="mt-2 font-mono text-[11px] text-[#00E5FF]">{qrSeed}</span>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={handleGenerateQr}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[#F5F7FA] hover:border-[#00E5FF]/50"
              >
                <QrCode className="h-3.5 w-3.5 text-[#00E5FF]" />
                <span>New QR</span>
              </button>
              <button
                type="button"
                onClick={handleSimulateScan}
                disabled={scanned}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2563FF] px-3 py-2 text-xs font-semibold text-[#F5F7FA] hover:bg-[#3B76FF] disabled:opacity-50"
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>{scanned ? 'Scanned ✓' : 'Simulate Scan'}</span>
              </button>
            </div>
          </div>

          {/* 2. SMARTPHONE BROWSER INTERFACE */}
          <div className="glass-panel-strong flex flex-col justify-between rounded-2xl p-5 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-heading text-sm font-semibold text-[#F5F7FA]">
                  2. Smartphone Browser UI
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    scanned
                      ? 'bg-[#22E6A1]/15 text-[#22E6A1]'
                      : 'bg-white/10 text-[#BFC8D6]'
                  }`}
                >
                  {scanned ? 'Connected' : 'Waiting for Scan'}
                </span>
              </div>

              {!scanned ? (
                <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 p-8 text-center">
                  <QrCode className="h-10 w-10 text-[#00E5FF]/60" />
                  <p className="mt-3 text-sm font-medium text-[#F5F7FA]">
                    Scan the station QR code
                  </p>
                  <p className="mt-1 text-xs text-[#BFC8D6]">
                    Click &ldquo;Simulate Scan&rdquo; on the laptop panel to open the mobile upload
                    interface.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  {/* Sample Documents */}
                  <div>
                    <span className="text-xs font-medium text-[#BFC8D6]">Sample Document</span>
                    <div className="mt-1.5 grid grid-cols-1 gap-1.5">
                      {DEMO_DOCUMENTS.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setSelectedDocId(d.id)}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                            selectedDocId === d.id
                              ? 'border-[#00E5FF]/60 bg-[#00E5FF]/10 text-[#F5F7FA]'
                              : 'border-white/10 bg-white/5 text-[#BFC8D6]'
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <FileText className="h-3.5 w-3.5 shrink-0 text-[#00E5FF]" />
                            <span className="truncate">{d.name}</span>
                          </span>
                          <span className="ml-2 shrink-0 text-[10px] text-[#BFC8D6]">
                            {d.pages}p • {d.type}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Print Settings */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-[#BFC8D6]">Paper Size</span>
                      <select
                        value={settings.paperSize}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            paperSize: e.target.value as PrintSettings['paperSize'],
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#05070D] px-2 py-1.5 text-[#F5F7FA]"
                      >
                        {printer.paperSizes.map((ps) => (
                          <option key={ps} value={ps}>
                            {ps}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-[10px] text-[#BFC8D6]">Copies</span>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={settings.copies}
                        onChange={(e) =>
                          setSettings((s) => ({ ...s, copies: Math.max(1, Number(e.target.value)) }))
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#05070D] px-2 py-1.5 text-[#F5F7FA]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setSettings((s) => ({
                          ...s,
                          orientation: s.orientation === 'portrait' ? 'landscape' : 'portrait',
                        }))
                      }
                      className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 capitalize text-[#F5F7FA]"
                    >
                      {settings.orientation}
                    </button>

                    <button
                      type="button"
                      disabled={!printer.supportsColor}
                      onClick={() =>
                        setSettings((s) => ({
                          ...s,
                          colorMode: s.colorMode === 'color' ? 'bw' : 'color',
                        }))
                      }
                      className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[#F5F7FA] disabled:opacity-40"
                    >
                      {printer.supportsColor && settings.colorMode === 'color'
                        ? 'Color'
                        : 'Black & White'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleStartPrint}
              disabled={!scanned || isPrinting}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#22E6A1] px-4 py-3 text-xs font-bold text-[#05070D] transition hover:brightness-110 disabled:opacity-40"
            >
              <Play className="h-4 w-4" />
              <span>
                {isPrinting
                  ? `Printing (${Math.round(printProgress * 100)}%)...`
                  : 'Start Demonstration Print'}
              </span>
            </button>
          </div>

          {/* 3. LIVE PREVIEW + 3D PRINTER ANIMATION */}
          <div className="glass-panel-strong flex flex-col justify-between rounded-2xl p-5 lg:col-span-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-heading text-sm font-semibold text-[#F5F7FA]">
                3. Live Preview &amp; Printer
              </span>
              <Printer className="h-4 w-4 text-[#00E5FF]" />
            </div>

            {/* Live Document Thumbnail Preview */}
            <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-[#05070D] p-3">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg border border-dashed border-white/15 bg-white/[0.02]">
                <div
                  style={{
                    width: `${Math.round(sheetWMm * thumbScale)}px`,
                    height: `${Math.round(sheetHMm * thumbScale)}px`,
                  }}
                  className={`flex flex-col justify-between rounded-[3px] border border-white/20 bg-[#F5F7FA] p-1.5 text-[#05070D] transition-all duration-300 ${
                    settings.colorMode === 'bw' || !printer.supportsColor ? 'grayscale' : ''
                  }`}
                >
                  <div className="h-1.5 w-full rounded-sm" style={{ background: doc.accentColor }} />
                  <div className="space-y-0.5">
                    <div className="h-0.5 w-4/5 bg-slate-400" />
                    <div className="h-0.5 w-3/5 bg-slate-300" />
                  </div>
                </div>
              </div>
              <div className="ml-3 flex-1 text-xs">
                <div className="font-semibold text-[#F5F7FA]">{doc.previewTitle}</div>
                <div className="mt-0.5 text-[11px] text-[#BFC8D6]">
                  {settings.paperSize} ({sheetWMm}×{sheetHMm}mm) • {settings.orientation} • {settings.copies}×{' '}
                  {printer.supportsColor && settings.colorMode === 'color' ? 'Color' : 'B&W'}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playClickTone(680);
                    setPreviewOpen(true);
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#00E5FF] transition hover:bg-[#00E5FF]/20"
                >
                  <Eye className="h-3 w-3" />
                  <span>Full Preview</span>
                </button>
              </div>
            </div>

            {previewOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070D]/90 p-4 backdrop-blur-md">
                <div className="glass-panel-strong w-full max-w-lg rounded-3xl p-6 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div>
                      <div className="font-heading text-base font-bold text-[#F5F7FA]">
                        Print Preview — {doc.name}
                      </div>
                      <div className="text-[11px] text-[#BFC8D6]">
                        {settings.paperSize} • {settings.orientation} •{' '}
                        {printer.supportsColor && settings.colorMode === 'color' ? 'Color' : 'Black & White'} •{' '}
                        {settings.copies} cop{settings.copies === 1 ? 'y' : 'ies'} • Margins: {settings.margins}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(false)}
                      aria-label="Close preview"
                      className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-[#BFC8D6] hover:text-[#F5F7FA]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#05070D] p-6">
                    <span className="mb-3 rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3 py-0.5 font-mono text-[11px] text-[#00E5FF]">
                      Scale vs A3: {settings.paperSize} — {sheetWMm} × {sheetHMm} mm ({settings.orientation})
                    </span>
                    <div className="flex h-[296px] w-[296px] items-center justify-center rounded-xl border border-dashed border-white/20 bg-white/[0.02]">
                      <div
                        style={{
                          width: `${Math.round(sheetWMm * modalScale)}px`,
                          height: `${Math.round(sheetHMm * modalScale)}px`,
                        }}
                        className={`relative flex flex-col justify-between rounded-[3px] bg-[#F5F7FA] text-[#05070D] shadow-2xl transition-all duration-300 ${
                          settings.margins === 'normal' ? 'p-4' : settings.margins === 'narrow' ? 'p-2' : 'p-0.5'
                        } ${settings.colorMode === 'bw' || !printer.supportsColor ? 'grayscale' : ''}`}
                      >
                        <div className="flex h-full flex-col justify-between overflow-hidden rounded-sm border border-dashed border-[#2563FF]/50 p-2">
                          <div>
                            <div className="h-2.5 w-full rounded-sm" style={{ background: doc.accentColor }} />
                            <div className="mt-2 truncate text-[10px] font-bold">{doc.previewTitle}</div>
                            <div className="mt-0.5 truncate text-[8px] text-slate-500">{doc.previewSubtitle}</div>
                            <div className="mt-2.5 space-y-1">
                              <div className="h-1 w-full bg-slate-300" />
                              <div className="h-1 w-11/12 bg-slate-300" />
                              <div className="h-1 w-4/5 bg-slate-200" />
                              <div className="h-1 w-5/6 bg-slate-200" />
                            </div>
                          </div>
                          <div className="flex items-center justify-between border-t border-slate-200 pt-1 text-[8px] text-slate-500">
                            <span>{settings.paperSize}</span>
                            <span>{doc.pages}p • {settings.pageRangeType}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(false)}
                      className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#F5F7FA]"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      disabled={!scanned || isPrinting}
                      onClick={() => {
                        setPreviewOpen(false);
                        handleStartPrint();
                      }}
                      className="rounded-xl bg-[#22E6A1] px-4 py-2 text-xs font-bold text-[#05070D] disabled:opacity-40"
                    >
                      Print Document
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 3D Printer Canvas */}
            <div className="relative mt-4 h-56 overflow-hidden rounded-xl border border-white/10 bg-[#05070D]">
              {webglSupported ? (
                <Canvas
                  dpr={quality === 'cinematic' ? [1, 1.5] : [1, 1.2]}
                  camera={{ position: [1.6, 1.35, 3.1], fov: 40 }}
                >
                  <Suspense fallback={null}>
                    <StudioLighting quality={quality} />
                    <Printer3D
                      position={[0, -0.2, 0]}
                      rotation={[0, -0.35, 0]}
                      scale={0.85}
                      isPrinting={isPrinting}
                      printProgress={printProgress}
                      isColorPrint={printer.supportsColor && settings.colorMode === 'color'}
                      statusColor={printCompleted ? '#22E6A1' : '#00E5FF'}
                    />
                  </Suspense>
                </Canvas>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-[#BFC8D6]">
                  Printer Simulation Ready
                </div>
              )}
            </div>

            {printCompleted && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#22E6A1]/30 bg-[#22E6A1]/10 px-3 py-2 text-xs text-[#22E6A1]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Demonstration print complete. Ready to reset session.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
