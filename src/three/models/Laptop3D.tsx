import React, { useMemo } from 'react';
import * as THREE from 'three';
import { PRINTER_MATERIALS } from '@/three/materials/pbrMaterials';
import { generateQRMatrix } from '@/utils/qrMatrix';

function createLaptopScreenTexture(sessionSeed: string, printerName: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  // Background
  ctx.fillStyle = '#05070D';
  ctx.fillRect(0, 0, 1024, 640);

  // Top bar
  ctx.fillStyle = '#0B1020';
  ctx.fillRect(0, 0, 1024, 64);
  ctx.fillStyle = '#00E5FF';
  ctx.fillRect(28, 20, 24, 24);
  ctx.fillStyle = '#F5F7FA';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('CampusInk Desktop Station', 68, 40);

  ctx.fillStyle = '#22E6A1';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('● PRINTER READY', 820, 39);

  // Left Diagnostics Panel
  ctx.fillStyle = '#0B1020';
  ctx.fillRect(36, 96, 460, 490);
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 96, 460, 490);

  ctx.fillStyle = '#BFC8D6';
  ctx.font = '16px sans-serif';
  ctx.fillText('ACTIVE PRINTER', 64, 144);
  ctx.fillStyle = '#F5F7FA';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(printerName, 64, 180);

  const rows = [
    ['Connection', 'USB 3.0 / Local Wi-Fi'],
    ['Paper Size', 'A4 (210 × 297 mm)'],
    ['Color Support', 'Available (CMYK)'],
    ['Queue Status', 'Ready • 0 Pending'],
    ['Session Mode', 'Auto-Cleanup Enabled'],
  ];

  rows.forEach(([label, val], idx) => {
    const y = 242 + idx * 62;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(64, y - 26, 404, 46);
    ctx.fillStyle = '#BFC8D6';
    ctx.font = '16px sans-serif';
    ctx.fillText(label, 80, y + 3);
    ctx.fillStyle = idx === 3 ? '#22E6A1' : '#00E5FF';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(val, 240, y + 3);
  });

  // Right QR Panel
  ctx.fillStyle = '#0B1020';
  ctx.fillRect(528, 96, 460, 490);
  ctx.strokeStyle = 'rgba(37, 99, 255, 0.45)';
  ctx.strokeRect(528, 96, 460, 490);

  ctx.fillStyle = '#F5F7FA';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Scan to Upload & Print', 636, 146);

  // Draw crisp QR
  const matrix = generateQRMatrix(sessionSeed, 21);
  const qrSize = 260;
  const cell = qrSize / matrix.length;
  const startX = 528 + (460 - qrSize) / 2;
  const startY = 180;

  ctx.fillStyle = '#F5F7FA';
  ctx.fillRect(startX - 14, startY - 14, qrSize + 28, qrSize + 28);

  ctx.fillStyle = '#05070D';
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix.length; c++) {
      if (matrix[r][c] === 1) {
        ctx.fillRect(startX + c * cell, startY + r * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }

  ctx.fillStyle = '#00E5FF';
  ctx.font = '16px sans-serif';
  ctx.fillText(`Session ID: ${sessionSeed}`, 624, 494);
  ctx.fillStyle = '#BFC8D6';
  ctx.font = '14px sans-serif';
  ctx.fillText('No mobile app required • Works in any browser', 600, 528);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

interface Laptop3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  sessionSeed?: string;
  printerName?: string;
}

export const Laptop3D: React.FC<Laptop3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  sessionSeed = 'CI-8492-A',
  printerName = 'CampusInk Laser M400',
}) => {
  const screenTex = useMemo(
    () => createLaptopScreenTexture(sessionSeed, printerName),
    [sessionSeed, printerName]
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Base */}
      <mesh material={PRINTER_MATERIALS.metallicSilver} position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.06, 1.42]} />
      </mesh>
      {/* Keyboard recess */}
      <mesh material={PRINTER_MATERIALS.darkTrim} position={[0, 0.032, -0.1]}>
        <boxGeometry args={[1.76, 0.01, 0.72]} />
      </mesh>
      {/* Trackpad */}
      <mesh material={PRINTER_MATERIALS.brushedSteel} position={[0, 0.033, 0.44]}>
        <boxGeometry args={[0.64, 0.008, 0.36]} />
      </mesh>
      {/* USB Port indicator on left side */}
      <mesh position={[-1.06, 0, -0.25]}>
        <boxGeometry args={[0.02, 0.026, 0.1]} />
        <meshStandardMaterial color="#00E5FF" emissive="#00E5FF" emissiveIntensity={1.2} />
      </mesh>

      {/* Lid / Screen */}
      <group position={[0, 0.03, -0.7]} rotation={[-0.28, 0, 0]}>
        <mesh material={PRINTER_MATERIALS.metallicSilver} position={[0, 0.66, 0]} castShadow>
          <boxGeometry args={[2.1, 1.32, 0.04]} />
        </mesh>
        {/* Display Bezel */}
        <mesh material={PRINTER_MATERIALS.darkTrim} position={[0, 0.66, 0.022]}>
          <boxGeometry args={[2.02, 1.24, 0.01]} />
        </mesh>
        {/* Active Screen */}
        <mesh position={[0, 0.66, 0.029]}>
          <planeGeometry args={[1.92, 1.16]} />
          <meshStandardMaterial
            map={screenTex}
            emissive="#ffffff"
            emissiveMap={screenTex}
            emissiveIntensity={0.65}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  );
};
