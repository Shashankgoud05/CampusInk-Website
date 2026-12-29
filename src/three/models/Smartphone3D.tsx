import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { PRINTER_MATERIALS } from '@/three/materials/pbrMaterials';

function createPhoneScreenTexture(statusText: string, accentColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#05070D';
  ctx.fillRect(0, 0, 512, 1024);

  // Browser URL bar
  ctx.fillStyle = '#0B1020';
  ctx.fillRect(24, 48, 464, 58);
  ctx.fillStyle = '#22E6A1';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('● local.campusink.station', 52, 84);

  // App Header
  ctx.fillStyle = '#F5F7FA';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('CampusInk Mobile', 32, 165);
  ctx.fillStyle = '#BFC8D6';
  ctx.font = '18px sans-serif';
  ctx.fillText(statusText, 32, 198);

  // Upload Dropzone
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 240, 448, 220);
  ctx.fillStyle = 'rgba(0, 229, 255, 0.08)';
  ctx.fillRect(32, 240, 448, 220);

  ctx.fillStyle = '#F5F7FA';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Quantum_Optics_Lab.pdf', 72, 336);
  ctx.fillStyle = '#00E5FF';
  ctx.font = '18px sans-serif';
  ctx.fillText('8 Pages • A4 • Color • Ready', 72, 372);

  // Settings pills
  const pills = ['Paper: A4', 'Color: On', 'Copies: 1', 'Duplex: Off'];
  pills.forEach((p, i) => {
    const x = 32 + (i % 2) * 232;
    const y = 500 + Math.floor(i / 2) * 76;
    ctx.fillStyle = '#0B1020';
    ctx.fillRect(x, y, 216, 58);
    ctx.strokeStyle = 'rgba(191,200,214,0.22)';
    ctx.strokeRect(x, y, 216, 58);
    ctx.fillStyle = '#F5F7FA';
    ctx.font = '18px sans-serif';
    ctx.fillText(p, x + 22, y + 36);
  });

  // Print CTA
  ctx.fillStyle = '#2563FF';
  ctx.fillRect(32, 860, 448, 84);
  ctx.fillStyle = '#F5F7FA';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PRINT DOCUMENT', 142, 910);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

interface Smartphone3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  statusText?: string;
  accentColor?: string;
  scanningLaser?: boolean;
}

export const Smartphone3D: React.FC<Smartphone3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  statusText = 'Connected • Browser Session',
  accentColor = '#00E5FF',
  scanningLaser = false,
}) => {
  const laserRef = useRef<THREE.Mesh>(null);
  const screenTex = useMemo(
    () => createPhoneScreenTexture(statusText, accentColor),
    [statusText, accentColor]
  );

  useFrame(({ clock }) => {
    if (laserRef.current && scanningLaser) {
      laserRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 3) * 0.14;
    }
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Titanium Frame */}
      <mesh material={PRINTER_MATERIALS.metallicSilver} castShadow>
        <boxGeometry args={[0.72, 1.44, 0.065]} />
      </mesh>
      {/* Back glass */}
      <mesh material={PRINTER_MATERIALS.matteChassis} position={[0, 0, -0.02]}>
        <boxGeometry args={[0.68, 1.4, 0.03]} />
      </mesh>
      {/* Screen */}
      <mesh position={[0, 0, 0.034]}>
        <planeGeometry args={[0.65, 1.34]} />
        <meshStandardMaterial
          map={screenTex}
          emissive="#ffffff"
          emissiveMap={screenTex}
          emissiveIntensity={0.65}
          roughness={0.15}
        />
      </mesh>
      {/* Camera bump on rear */}
      <mesh material={PRINTER_MATERIALS.darkTrim} position={[0.18, 0.5, -0.045]}>
        <boxGeometry args={[0.2, 0.24, 0.025]} />
      </mesh>

      {/* Optional Scanning Laser Cone */}
      {scanningLaser && (
        <mesh ref={laserRef} position={[0, 0.3, -0.75]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.48, 1.4, 4, 1, true]} />
          <meshBasicMaterial
            color="#22E6A1"
            transparent
            opacity={0.22}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
};
