import React, { Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Download, Clock, RefreshCw, Settings, Monitor, Smartphone, Wifi } from 'lucide-react';
import { DOWNLOAD_CONFIG } from '@/config/downloads';
import { useApp } from '@/context/AppContext';
import { StudioLighting } from '@/three/lighting/StudioLighting';
import { Laptop3D } from '@/three/models/Laptop3D';

export const DownloadSection: React.FC = () => {
  const { quality, webglSupported, playClickTone } = useApp();
  const [qrSeed, setQrSeed] = useState('CI-STATION-01');

  return (
    <section id="download" className="border-t border-white/10 bg-[#05070D] py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Software Info & Download Controls */}
          <div className="lg:col-span-6">
            <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
              Desktop Station &amp; Companion APK
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-5xl">
              Your printing station
              <br />
              <span className="text-gradient-cyan">starts here.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#BFC8D6] sm:text-base">
              Install the standalone CampusInk Windows desktop station to host your printer in its
              own independent window. On mobile, print right from your smartphone browser or use
              our lightweight Android companion APK.
            </p>

            {/* Primary Download Buttons: Windows EXE + Android APK */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              {DOWNLOAD_CONFIG.downloadAvailable ? (
                <a
                  href={DOWNLOAD_CONFIG.installerUrl}
                  download="CampusInk-Setup.exe"
                  onClick={() => playClickTone(760)}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#2563FF] px-5 py-4 text-sm font-semibold text-[#F5F7FA] shadow-[0_0_32px_rgba(37,99,255,0.45)] transition hover:bg-[#3B76FF]"
                >
                  <Download className="h-4 w-4" />
                  <span>Download for Windows ({DOWNLOAD_CONFIG.installerFileSize})</span>
                </a>
              ) : (
                <div className="glass-panel-strong flex flex-wrap items-center gap-3 rounded-2xl px-5 py-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00E5FF]/15 text-[#00E5FF]">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#F5F7FA]">
                      Download coming soon
                    </div>
                    <div className="text-xs text-[#BFC8D6]">
                      Windows 10 / 11 (64-bit) standalone installer ({DOWNLOAD_CONFIG.installerUrl})
                    </div>
                  </div>
                </div>
              )}

              {DOWNLOAD_CONFIG.androidApkAvailable && (
                <a
                  href={DOWNLOAD_CONFIG.androidApkUrl}
                  download="CampusInk.apk"
                  onClick={() => playClickTone(820)}
                  className="inline-flex items-center gap-2.5 rounded-xl border border-[#22E6A1]/50 bg-[#22E6A1]/15 px-5 py-4 text-sm font-semibold text-[#22E6A1] transition hover:bg-[#22E6A1]/25"
                >
                  <Smartphone className="h-4 w-4" />
                  <span>Download Android APK ({DOWNLOAD_CONFIG.androidApkSize})</span>
                </a>
              )}

              <Link
                to="/release-notes"
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-3.5 text-xs font-semibold text-[#F5F7FA] transition hover:border-[#00E5FF]/50"
              >
                Release Notes
              </Link>
            </div>

            {/* Installer Metadata */}
            <div className="mt-6 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-[#0B1020]/50 p-3">
                <div className="text-[10px] text-[#BFC8D6]">Version / Release</div>
                <div className="mt-0.5 font-mono font-semibold text-[#F5F7FA]">
                  v{DOWNLOAD_CONFIG.currentVersion} • {DOWNLOAD_CONFIG.releaseDate}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0B1020]/50 p-3">
                <div className="text-[10px] text-[#BFC8D6]">Windows SHA-256</div>
                <div
                  title={DOWNLOAD_CONFIG.sha256Checksum}
                  className="mt-0.5 truncate font-mono text-[11px] text-[#00E5FF]"
                >
                  {DOWNLOAD_CONFIG.sha256Checksum}
                </div>
              </div>
              <div className="col-span-2 rounded-xl border border-white/10 bg-[#0B1020]/50 p-3 sm:col-span-1">
                <div className="text-[10px] text-[#BFC8D6]">Android APK SHA-256</div>
                <div
                  title={DOWNLOAD_CONFIG.androidApkSha256}
                  className="mt-0.5 truncate font-mono text-[11px] text-[#22E6A1]"
                >
                  {DOWNLOAD_CONFIG.androidApkSha256}
                </div>
              </div>
            </div>

            {/* Platform Roadmap */}
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {DOWNLOAD_CONFIG.platforms.map((plat) => (
                <div
                  key={plat.id}
                  className="rounded-xl border border-white/10 bg-[#0B1020]/40 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-[#F5F7FA]">
                      {plat.id === 'android' ? (
                        <Smartphone className="h-3.5 w-3.5 text-[#22E6A1]" />
                      ) : (
                        <Monitor className="h-3.5 w-3.5 text-[#00E5FF]" />
                      )}
                      {plat.name}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        plat.status === 'primary'
                          ? 'bg-[#2563FF]/25 text-[#00E5FF]'
                          : plat.status === 'available' || plat.status === 'not-required'
                          ? 'bg-[#22E6A1]/20 text-[#22E6A1]'
                          : 'bg-white/10 text-[#BFC8D6]'
                      }`}
                    >
                      {plat.badge}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#BFC8D6]">
                    {plat.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 3D Laptop Running Desktop Application + Live Controls */}
          <div className="lg:col-span-6">
            <div className="glass-panel-strong overflow-hidden rounded-3xl p-4">
              <div className="h-[340px] w-full rounded-2xl bg-[#05070D] sm:h-[400px]">
                {webglSupported ? (
                  <Canvas
                    dpr={quality === 'cinematic' ? [1, 1.5] : [1, 1.2]}
                    camera={{ position: [0, 1.25, 3.3], fov: 40 }}
                  >
                    <Suspense fallback={null}>
                      <StudioLighting quality={quality} />
                      <Laptop3D
                        position={[0, -0.45, 0.2]}
                        rotation={[0.05, 0, 0]}
                        scale={1.05}
                        sessionSeed={qrSeed}
                        printerName="CampusInk Laser M400"
                      />
                      <OrbitControls enableZoom={false} enablePan={false} />
                    </Suspense>
                  </Canvas>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-[#BFC8D6]">
                    CampusInk Desktop Station Preview
                  </div>
                )}
              </div>

              {/* Station Status Bar */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#05070D]/80 px-4 py-3 text-xs">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-[#22E6A1]">
                    <span className="h-2 w-2 rounded-full bg-[#22E6A1]" />
                    Station Ready
                  </span>
                  <span className="flex items-center gap-1.5 text-[#BFC8D6]">
                    <Wifi className="h-3.5 w-3.5 text-[#00E5FF]" />
                    Local Network
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playClickTone(660);
                      setQrSeed(`CI-${Math.floor(1000 + Math.random() * 9000)}`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-[#F5F7FA] hover:border-[#00E5FF]/50"
                  >
                    <RefreshCw className="h-3 w-3 text-[#00E5FF]" />
                    <span>Refresh Session</span>
                  </button>
                  <Link
                    to="/installation-guide"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-[#BFC8D6] hover:text-[#F5F7FA]"
                  >
                    <Settings className="h-3 w-3" />
                    <span>Setup Guide</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
