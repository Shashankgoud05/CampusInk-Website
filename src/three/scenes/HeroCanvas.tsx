import React, { Suspense, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useApp } from '@/context/AppContext';
import { StudioLighting } from '@/three/lighting/StudioLighting';
import { LabEnvironment } from '@/three/scenes/LabEnvironment';
import { Printer3D } from '@/three/models/Printer3D';
import { Laptop3D } from '@/three/models/Laptop3D';
import { Smartphone3D } from '@/three/models/Smartphone3D';
import { DataStreams3D } from '@/three/models/DataStreams3D';

interface HeroSceneContentProps {
  isPrinting: boolean;
  printProgress: number;
}

const HeroSceneContent: React.FC<HeroSceneContentProps> = ({ isPrinting, printProgress }) => {
  const { quality, isMobile } = useApp();
  const ecosystemRef = useRef<THREE.Group>(null);

  useFrame(({ pointer }) => {
    if (!ecosystemRef.current) return;
    // Subtle mouse parallax response
    const targetRotY = pointer.x * 0.14;
    const targetRotX = -pointer.y * 0.05;
    ecosystemRef.current.rotation.y = THREE.MathUtils.lerp(
      ecosystemRef.current.rotation.y,
      targetRotY,
      0.04
    );
    ecosystemRef.current.rotation.x = THREE.MathUtils.lerp(
      ecosystemRef.current.rotation.x,
      targetRotX,
      0.04
    );
  });

  const printerPos: [number, number, number] = isMobile ? [0, -0.35, 0] : [0.55, -0.25, 0.25];
  const laptopPos: [number, number, number] = isMobile ? [-1.1, -0.45, -1.6] : [-1.85, -0.42, -1.05];
  const phonePos: [number, number, number] = isMobile ? [1.25, 0.55, 0.5] : [2.35, 0.35, 0.65];

  return (
    <>
      <StudioLighting quality={quality} />
      <LabEnvironment quality={quality} />

      <group ref={ecosystemRef}>
        <Printer3D
          position={printerPos}
          rotation={[0, -0.35, 0]}
          scale={isMobile ? 0.85 : 1.05}
          isPrinting={isPrinting}
          printProgress={printProgress}
          statusColor={isPrinting ? '#22E6A1' : '#00E5FF'}
        />

        <Laptop3D
          position={laptopPos}
          rotation={[0, 0.45, 0]}
          scale={isMobile ? 0.68 : 0.82}
          sessionSeed="CI-HERO-2026"
          printerName="CampusInk Reference M400"
        />

        <Smartphone3D
          position={phonePos}
          rotation={[0.08, -0.42, -0.05]}
          scale={isMobile ? 0.72 : 0.88}
          statusText={isPrinting ? 'Printing Sheet 1/1...' : 'Ready to Upload'}
        />

        <DataStreams3D
          phonePos={phonePos}
          laptopPos={laptopPos}
          printerPos={printerPos}
          active={true}
          showUsbCable={true}
        />
      </group>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        maxPolarAngle={Math.PI / 2 - 0.08}
        minPolarAngle={Math.PI / 4}
        autoRotate={!isPrinting}
        autoRotateSpeed={0.35}
      />

      {quality === 'cinematic' && (
        <EffectComposer>
          <Bloom mipmapBlur luminanceThreshold={1.05} intensity={0.42} />
        </EffectComposer>
      )}
    </>
  );
};

interface HeroCanvasProps {
  isPrinting: boolean;
  printProgress: number;
}

export const HeroCanvas: React.FC<HeroCanvasProps> = ({ isPrinting, printProgress }) => {
  const { quality, webglSupported } = useApp();

  if (!webglSupported) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#05070D] p-8 text-center">
        <div className="glass-panel max-w-md rounded-2xl p-6">
          <p className="font-heading text-lg font-semibold text-[#00E5FF]">3D Hardware Preview</p>
          <p className="mt-2 text-sm text-[#BFC8D6]">
            WebGL is disabled or unavailable on this device. All CampusInk features, interactive
            print settings, and downloads remain fully accessible.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Canvas
      shadows={quality !== 'performance'}
      dpr={quality === 'cinematic' ? [1, 2] : [1, 1.25]}
      camera={{ position: [0.4, 1.35, 5.4], fov: 42 }}
      gl={{ antialias: quality !== 'performance', powerPreference: 'high-performance' }}
      className="h-full w-full cursor-grab active:cursor-grabbing"
    >
      <Suspense fallback={null}>
        <HeroSceneContent isPrinting={isPrinting} printProgress={printProgress} />
      </Suspense>
    </Canvas>
  );
};
