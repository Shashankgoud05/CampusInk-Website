import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { PRINTER_MATERIALS } from '@/three/materials/pbrMaterials';

export interface PrinterPartInfo {
  id: string;
  label: string;
  description: string;
  offset: [number, number, number];
  hotspot: [number, number, number];
}

export const PRINTER_EXPLODED_PARTS: PrinterPartInfo[] = [
  {
    id: 'housing',
    label: 'Outer Housing',
    description: 'Anodized matte chassis with acoustic damping and front ventilation channels.',
    offset: [0, 0.72, 0],
    hotspot: [0, 0.62, 0.55],
  },
  {
    id: 'control-panel',
    label: 'Control Panel',
    description: 'Capacitive glass touch strip with status LEDs and instant session indicators.',
    offset: [0.55, 0.45, 0.75],
    hotspot: [0.75, 0.36, 0.78],
  },
  {
    id: 'ink-cartridge',
    label: 'Ink / Toner Cartridge',
    description: 'High-yield CMYK + Matte Black precision cartridge bay with optical level sensors.',
    offset: [0, 0.48, -0.35],
    hotspot: [0, 0.28, 0.1],
  },
  {
    id: 'print-mechanism',
    label: 'Printing Mechanism',
    description: 'Precision linear rail carriage with micro-piezo / laser imaging assembly.',
    offset: [-0.65, 0.26, 0],
    hotspot: [-0.45, 0.16, 0.15],
  },
  {
    id: 'feed-rollers',
    label: 'Feed Rollers',
    description: 'High-grip elastomer rollers preventing skew across A4, Letter, and Legal media.',
    offset: [0, 0.12, -0.78],
    hotspot: [0, -0.05, -0.45],
  },
  {
    id: 'paper-tray',
    label: 'Paper Tray',
    description: '250-sheet adjustable input cassette with automatic media-size guides.',
    offset: [0, -0.42, 0.85],
    hotspot: [0, -0.34, 0.82],
  },
  {
    id: 'output-tray',
    label: 'Output Tray',
    description: 'Telescoping catch tray engineered for flat, curl-free document stacking.',
    offset: [0, -0.1, 1.05],
    hotspot: [0, 0.04, 1.02],
  },
  {
    id: 'usb-interface',
    label: 'USB Interface',
    description: 'High-speed USB 3.0 Type-B port bridging directly to the CampusInk Windows host.',
    offset: [-1.15, -0.15, -0.45],
    hotspot: [-1.12, -0.1, -0.45],
  },
  {
    id: 'wireless-module',
    label: 'Wireless Module',
    description: 'Dual-band Wi-Fi & mDNS transceiver for local-network printer discovery.',
    offset: [1.15, 0.15, -0.45],
    hotspot: [1.12, 0.1, -0.45],
  },
  {
    id: 'internal-frame',
    label: 'Internal Structure',
    description: 'Die-cast aluminum spine maintaining sub-millimeter mechanical alignment.',
    offset: [0, -0.58, 0],
    hotspot: [0, -0.42, 0],
  },
];

function createPrintedDocumentTexture(accentColor = '#00E5FF', isColor = true): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F5F7FA';
  ctx.fillRect(0, 0, 512, 680);

  // Header band
  ctx.fillStyle = isColor ? '#0B1020' : '#1F2937';
  ctx.fillRect(0, 0, 512, 110);

  ctx.fillStyle = isColor ? accentColor : '#9CA3AF';
  ctx.fillRect(36, 36, 8, 42);

  ctx.fillStyle = '#F5F7FA';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('CAMPUSINK', 58, 60);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = isColor ? '#BFC8D6' : '#D1D5DB';
  ctx.fillText('VERIFIED SMART PRINT OUTPUT', 58, 82);

  // Simulated document chart & lines
  ctx.fillStyle = '#0B1020';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Applied Optics — Lab Summary', 36, 162);

  ctx.fillStyle = '#64748B';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(36, 190 + i * 22, i === 5 ? 280 : 440, 8);
  }

  // Diagram box
  ctx.strokeStyle = isColor ? '#2563FF' : '#4B5563';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 345, 440, 175);

  ctx.fillStyle = isColor ? 'rgba(0, 229, 255, 0.14)' : 'rgba(107, 114, 128, 0.15)';
  ctx.fillRect(54, 365, 180, 135);
  ctx.fillStyle = isColor ? '#2563FF' : '#374151';
  ctx.fillRect(256, 395, 40, 105);
  ctx.fillStyle = isColor ? '#00E5FF' : '#6B7280';
  ctx.fillRect(312, 370, 40, 130);
  ctx.fillStyle = isColor ? '#7957FF' : '#9CA3AF';
  ctx.fillRect(368, 420, 40, 80);

  // Footer QR stamp
  ctx.fillStyle = '#0B1020';
  ctx.fillRect(36, 560, 74, 74);
  ctx.fillStyle = '#F5F7FA';
  ctx.fillRect(46, 570, 18, 18);
  ctx.fillRect(82, 570, 18, 18);
  ctx.fillRect(46, 606, 18, 18);
  ctx.fillStyle = isColor ? accentColor : '#D1D5DB';
  ctx.fillRect(72, 594, 14, 14);

  ctx.fillStyle = '#334155';
  ctx.font = '14px sans-serif';
  ctx.fillText('Session: AUTO-CLEANUP • A4 • 600 DPI', 128, 595);
  ctx.fillText('Printed via CampusInk Desktop Station', 128, 620);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

interface Printer3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number] | number;
  isPrinting?: boolean;
  printProgress?: number; // 0..1
  explodeFactor?: number; // 0..1
  selectedPartId?: string | null;
  onSelectPart?: (part: PrinterPartInfo | null) => void;
  showHotspots?: boolean;
  statusColor?: string;
  isColorPrint?: boolean;
  powerOn?: boolean;
}

export const Printer3D: React.FC<Printer3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  isPrinting = false,
  printProgress = 0,
  explodeFactor = 0,
  selectedPartId = null,
  onSelectPart,
  showHotspots = false,
  statusColor = '#00E5FF',
  isColorPrint = true,
  powerOn = true,
}) => {
  const carriageRef = useRef<THREE.Mesh>(null);
  const roller1Ref = useRef<THREE.Mesh>(null);
  const roller2Ref = useRef<THREE.Mesh>(null);
  const ledRef = useRef<THREE.MeshStandardMaterial>(null);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);

  const docTexture = useMemo(() => createPrintedDocumentTexture('#00E5FF', isColorPrint), [isColorPrint]);

  // Helper to compute exploded offset
  const getOffset = (partId: string): [number, number, number] => {
    const part = PRINTER_EXPLODED_PARTS.find((p) => p.id === partId);
    if (!part) return [0, 0, 0];
    return [
      part.offset[0] * explodeFactor,
      part.offset[1] * explodeFactor,
      part.offset[2] * explodeFactor,
    ];
  };

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (isPrinting) {
      if (carriageRef.current) {
        carriageRef.current.position.x = Math.sin(t * 14) * 0.62;
      }
      if (roller1Ref.current) roller1Ref.current.rotation.x += 0.14;
      if (roller2Ref.current) roller2Ref.current.rotation.x += 0.14;
    }
    if (ledRef.current) {
      ledRef.current.emissiveIntensity = powerOn ? 1.4 + Math.sin(t * 3.5) * 0.45 : 0.05;
    }
  });

  // Emerging paper sheet position & subtle bend
  const paperSlide = THREE.MathUtils.clamp(printProgress, 0, 1);
  const paperZ = 0.25 + paperSlide * 0.92;
  const paperY = 0.05 - Math.pow(paperSlide, 2) * 0.04;
  const paperRotX = -Math.PI / 2 + paperSlide * 0.12;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* 1. INTERNAL MECHANICAL STRUCTURE */}
      <group position={getOffset('internal-frame')}>
        <mesh material={PRINTER_MATERIALS.brushedSteel} castShadow receiveShadow position={[0, -0.22, 0]}>
          <boxGeometry args={[1.92, 0.14, 1.38]} />
        </mesh>
        {/* Side structural pillars */}
        <mesh material={PRINTER_MATERIALS.brushedSteel} position={[-0.92, 0.05, 0]}>
          <boxGeometry args={[0.08, 0.52, 1.3]} />
        </mesh>
        <mesh material={PRINTER_MATERIALS.brushedSteel} position={[0.92, 0.05, 0]}>
          <boxGeometry args={[0.08, 0.52, 1.3]} />
        </mesh>
      </group>

      {/* 2. OUTER HOUSING + VENTILATION + BRANDING */}
      <group position={getOffset('housing')}>
        {/* Main Matte Black Upper Chassis */}
        <mesh material={PRINTER_MATERIALS.matteChassis} castShadow receiveShadow position={[0, 0.24, -0.06]}>
          <boxGeometry args={[2.16, 0.56, 1.44]} />
        </mesh>
        {/* Metallic Silver Accent Band */}
        <mesh material={PRINTER_MATERIALS.metallicSilver} castShadow position={[0, 0.49, 0.04]}>
          <boxGeometry args={[2.18, 0.06, 1.32]} />
        </mesh>
        {/* Smoked Transparent Viewing Window */}
        <mesh material={PRINTER_MATERIALS.smokedGlass} position={[0, 0.53, 0.02]}>
          <boxGeometry args={[1.46, 0.03, 0.78]} />
        </mesh>
        {/* Ventilation Louvers (left & right) */}
        {[-0.4, -0.2, 0, 0.2, 0.4].map((zOff, idx) => (
          <React.Fragment key={idx}>
            <mesh material={PRINTER_MATERIALS.darkTrim} position={[-1.085, 0.22, zOff]}>
              <boxGeometry args={[0.02, 0.24, 0.06]} />
            </mesh>
            <mesh material={PRINTER_MATERIALS.darkTrim} position={[1.085, 0.22, zOff]}>
              <boxGeometry args={[0.02, 0.24, 0.06]} />
            </mesh>
          </React.Fragment>
        ))}
      </group>

      {/* 3. CONTROL PANEL & ILLUMINATED STATUS */}
      <group position={getOffset('control-panel')}>
        <mesh
          material={PRINTER_MATERIALS.darkTrim}
          position={[0.72, 0.52, 0.58]}
          rotation={[-0.35, 0, 0]}
          castShadow
        >
          <boxGeometry args={[0.64, 0.06, 0.24]} />
        </mesh>
        {/* Power / Status LED Bar */}
        <mesh position={[0.6, 0.555, 0.6]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[0.28, 0.018, 0.03]} />
          <meshStandardMaterial
            ref={ledRef}
            color={powerOn ? statusColor : '#334155'}
            emissive={powerOn ? statusColor : '#000000'}
            emissiveIntensity={powerOn ? 1.6 : 0.05}
          />
        </mesh>
        {/* Illuminated Control Buttons */}
        {[-0.08, 0.06, 0.2].map((bx, i) => (
          <mesh key={i} position={[0.72 + bx, 0.555, 0.55]} rotation={[-0.35, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.015, 16]} />
            <meshStandardMaterial
              color={i === 0 ? '#22E6A1' : '#2563FF'}
              emissive={i === 0 ? '#22E6A1' : '#2563FF'}
              emissiveIntensity={powerOn ? 1.1 : 0.1}
            />
          </mesh>
        ))}
      </group>

      {/* 4. INK / TONER CARTRIDGE BAY */}
      <group position={getOffset('ink-cartridge')}>
        {[
          { x: -0.36, color: '#00E5FF' },
          { x: -0.12, color: '#EC4899' },
          { x: 0.12, color: '#FACC15' },
          { x: 0.36, color: '#1E293B' },
        ].map((tank, idx) => (
          <group key={idx} position={[tank.x, 0.22, 0.08]}>
            <mesh material={PRINTER_MATERIALS.darkTrim}>
              <boxGeometry args={[0.18, 0.18, 0.32]} />
            </mesh>
            <mesh position={[0, 0.095, 0]}>
              <boxGeometry args={[0.14, 0.02, 0.24]} />
              <meshStandardMaterial color={tank.color} emissive={tank.color} emissiveIntensity={0.45} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 5. PRINTING MECHANISM (CARRIAGE + RAIL) */}
      <group position={getOffset('print-mechanism')}>
        <mesh material={PRINTER_MATERIALS.metallicSilver} position={[0, 0.16, 0.18]}>
          <boxGeometry args={[1.68, 0.035, 0.04]} />
        </mesh>
        <mesh ref={carriageRef} material={PRINTER_MATERIALS.matteChassis} position={[0, 0.14, 0.18]}>
          <boxGeometry args={[0.28, 0.12, 0.22]} />
        </mesh>
      </group>

      {/* 6. FEED ROLLERS */}
      <group position={getOffset('feed-rollers')}>
        <mesh
          ref={roller1Ref}
          material={PRINTER_MATERIALS.rubberRoller}
          position={[0, 0.04, -0.32]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.045, 0.045, 1.48, 20]} />
        </mesh>
        <mesh
          ref={roller2Ref}
          material={PRINTER_MATERIALS.rubberRoller}
          position={[0, 0.04, 0.32]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.04, 0.04, 1.48, 20]} />
        </mesh>
      </group>

      {/* 7. PAPER INPUT TRAY */}
      <group position={getOffset('paper-tray')}>
        <mesh material={PRINTER_MATERIALS.matteChassis} position={[0, -0.34, 0.22]} castShadow receiveShadow>
          <boxGeometry args={[1.64, 0.14, 1.38]} />
        </mesh>
        {/* Paper stack inside tray */}
        <mesh material={PRINTER_MATERIALS.paperSheet} position={[0, -0.26, 0.28]}>
          <boxGeometry args={[1.38, 0.06, 1.18]} />
        </mesh>
      </group>

      {/* 8. OUTPUT TRAY + EMERGING PRINTED SHEET */}
      <group position={getOffset('output-tray')}>
        <mesh material={PRINTER_MATERIALS.metallicSilver} position={[0, -0.02, 0.86]} rotation={[0.08, 0, 0]}>
          <boxGeometry args={[1.52, 0.03, 0.72]} />
        </mesh>

        {/* Emerging Printed Document */}
        {paperSlide > 0.01 && (
          <mesh
            position={[0, paperY, paperZ]}
            rotation={[paperRotX, 0, 0]}
            castShadow
          >
            <planeGeometry args={[1.15, 1.48, 1, 8]} />
            <meshStandardMaterial map={docTexture} roughness={0.75} metalness={0.02} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>

      {/* 9. USB INTERFACE */}
      <group position={getOffset('usb-interface')}>
        <mesh material={PRINTER_MATERIALS.brushedSteel} position={[-1.08, -0.1, -0.45]}>
          <boxGeometry args={[0.08, 0.12, 0.14]} />
        </mesh>
        <mesh position={[-1.12, -0.1, -0.45]}>
          <boxGeometry args={[0.02, 0.06, 0.08]} />
          <meshStandardMaterial color="#2563FF" emissive="#2563FF" emissiveIntensity={1.2} />
        </mesh>
      </group>

      {/* 10. WIRELESS COMMUNICATION MODULE */}
      <group position={getOffset('wireless-module')}>
        <mesh material={PRINTER_MATERIALS.darkTrim} position={[1.06, 0.1, -0.45]}>
          <boxGeometry args={[0.08, 0.16, 0.22]} />
        </mesh>
        <mesh position={[1.11, 0.1, -0.45]}>
          <boxGeometry args={[0.02, 0.1, 0.14]} />
          <meshStandardMaterial color="#00E5FF" emissive="#00E5FF" emissiveIntensity={1.1} />
        </mesh>
      </group>

      {/* EXPLODED VIEW HOTSPOTS */}
      {showHotspots &&
        explodeFactor > 0.25 &&
        PRINTER_EXPLODED_PARTS.map((part) => {
          const isSelected = selectedPartId === part.id;
          const isHovered = hoveredPart === part.id;
          const pos: [number, number, number] = [
            part.hotspot[0] + part.offset[0] * explodeFactor,
            part.hotspot[1] + part.offset[1] * explodeFactor,
            part.hotspot[2] + part.offset[2] * explodeFactor,
          ];
          return (
            <Html key={part.id} position={pos} center distanceFactor={6}>
              <button
                type="button"
                onClick={() => onSelectPart?.(isSelected ? null : part)}
                onMouseEnter={() => setHoveredPart(part.id)}
                onMouseLeave={() => setHoveredPart(null)}
                className={`group flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-all duration-200 whitespace-nowrap border ${
                  isSelected
                    ? 'bg-[#00E5FF] text-[#05070D] border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.6)]'
                    : isHovered
                    ? 'bg-[#0B1020]/95 text-[#F5F7FA] border-[#00E5FF]/80'
                    : 'bg-[#0B1020]/80 text-[#BFC8D6] border-white/20 backdrop-blur-md'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isSelected ? 'bg-[#05070D]' : 'bg-[#00E5FF]'
                  }`}
                />
                <span>{part.label}</span>
              </button>
            </Html>
          );
        })}
    </group>
  );
};
