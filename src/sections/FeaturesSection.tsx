import React, { Suspense, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FEATURES_LIST } from '@/config/data';
import { useApp } from '@/context/AppContext';
import { StudioLighting } from '@/three/lighting/StudioLighting';

const Feature3DArtifact: React.FC<{ activeIndex: number }> = ({ activeIndex }) => {
  const groupRef = React.useRef<THREE.Group>(null);
  const colors = ['#00E5FF', '#2563FF', '#7957FF', '#22E6A1'];
  const accent = colors[activeIndex % colors.length];

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = clock.getElapsedTime() * 0.55;
    groupRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.6) * 0.08;
  });

  return (
    <group ref={groupRef}>
      <mesh>
        {activeIndex % 3 === 0 ? (
          <octahedronGeometry args={[1.05, 0]} />
        ) : activeIndex % 3 === 1 ? (
          <torusKnotGeometry args={[0.72, 0.22, 96, 16]} />
        ) : (
          <icosahedronGeometry args={[1.0, 1]} />
        )}
        <meshStandardMaterial
          color="#0B1020"
          emissive={accent}
          emissiveIntensity={0.45}
          metalness={0.8}
          roughness={0.2}
          wireframe={activeIndex % 2 === 1}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 1.5, 48]} />
        <meshBasicMaterial color={accent} transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export const FeaturesSection: React.FC = () => {
  const { quality, webglSupported, playClickTone } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const activeFeature = FEATURES_LIST[activeIndex];

  return (
    <section id="features" className="border-t border-white/10 bg-[#05070D] py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
            Platform Capabilities
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-5xl">
            Everything you need.
            <br />
            <span className="text-[#BFC8D6]">Nothing in your way.</span>
          </h2>
        </div>

        {/* Interactive Split Feature Stage */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left: 3D Feature Stage */}
          <div className="glass-panel-strong relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 lg:col-span-5">
            <div className="h-64 w-full sm:h-72">
              {webglSupported ? (
                <Canvas
                  dpr={quality === 'cinematic' ? [1, 1.5] : [1, 1.2]}
                  camera={{ position: [0, 0.4, 3.8], fov: 42 }}
                >
                  <Suspense fallback={null}>
                    <StudioLighting quality={quality} />
                    <Feature3DArtifact activeIndex={activeIndex} />
                  </Suspense>
                </Canvas>
              ) : (
                <div className="flex h-full items-center justify-center font-mono text-4xl font-bold text-[#00E5FF]">
                  {activeFeature.num}
                </div>
              )}
            </div>

            <div className="mt-4 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#00E5FF]">
                  FEATURE {activeFeature.num}
                </span>
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] text-[#BFC8D6]">
                  {activeFeature.tag}
                </span>
              </div>
              <h3 className="mt-2 font-heading text-2xl font-bold text-[#F5F7FA]">
                {activeFeature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#BFC8D6]">
                {activeFeature.description}
              </p>
            </div>
          </div>

          {/* Right: Interactive Horizontal / Stepped List */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:col-span-7">
            {FEATURES_LIST.map((feat, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={feat.num}
                  type="button"
                  onClick={() => {
                    playClickTone(600 + idx * 15);
                    setActiveIndex(idx);
                  }}
                  className={`group flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-[#00E5FF]/60 bg-[#0B1020] shadow-[0_0_24px_rgba(0,229,255,0.12)]'
                      : 'border-white/10 bg-[#0B1020]/40 hover:border-white/25 hover:bg-[#0B1020]/75'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-bold ${
                      isSelected ? 'text-[#00E5FF]' : 'text-[#BFC8D6]/60'
                    }`}
                  >
                    {feat.num}
                  </span>
                  <div>
                    <div className="font-heading text-sm font-semibold text-[#F5F7FA]">
                      {feat.title}
                    </div>
                    <div className="mt-1 line-clamp-2 text-xs text-[#BFC8D6]/85">
                      {feat.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
