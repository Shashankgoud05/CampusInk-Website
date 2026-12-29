import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { generateQRMatrix } from '@/utils/qrMatrix';

interface QRStructure3DProps {
  seed?: string;
  position?: [number, number, number];
  scale?: number;
  assembleProgress?: number; // 0 = scattered particles, 1 = crisp QR
  scanning?: boolean;
  color?: string;
}

export const QRStructure3D: React.FC<QRStructure3DProps> = ({
  seed = 'CAMPUSINK-SESSION-01',
  position = [0, 0, 0],
  scale = 1,
  assembleProgress = 1,
  scanning = true,
  color = '#00E5FF',
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const scanBeamRef = useRef<THREE.Mesh>(null);
  const matrix = useMemo(() => generateQRMatrix(seed, 21), [seed]);

  const blocks = useMemo(() => {
    const items: { tx: number; ty: number; sx: number; sy: number; sz: number }[] = [];
    const size = matrix.length;
    const step = 0.055;
    const offset = ((size - 1) * step) / 2;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (matrix[r][c] === 1) {
          const tx = c * step - offset;
          const ty = (size - 1 - r) * step - offset;
          // Deterministic scatter offset
          const angle = (r * 13 + c * 7) * 0.7;
          const radius = 0.8 + ((r * c) % 5) * 0.25;
          items.push({
            tx,
            ty,
            sx: tx + Math.cos(angle) * radius,
            sy: ty + Math.sin(angle) * radius,
            sz: Math.sin(r + c) * 0.9,
          });
        }
      }
    }
    return items;
  }, [matrix]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!meshRef.current) return;
    const t = THREE.MathUtils.clamp(assembleProgress, 0, 1);
    const eased = 1 - Math.pow(1 - t, 3);

    blocks.forEach((b, i) => {
      dummy.position.set(
        THREE.MathUtils.lerp(b.sx, b.tx, eased),
        THREE.MathUtils.lerp(b.sy, b.ty, eased),
        THREE.MathUtils.lerp(b.sz, 0, eased)
      );
      const s = THREE.MathUtils.lerp(0.45, 1, eased);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [blocks, assembleProgress, dummy]);

  useFrame(({ clock }) => {
    if (scanBeamRef.current && scanning) {
      const y = Math.sin(clock.getElapsedTime() * 2.4) * 0.56;
      scanBeamRef.current.position.y = y;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Backing plate */}
      <mesh position={[0, 0, -0.025]}>
        <boxGeometry args={[1.32, 1.32, 0.02]} />
        <meshStandardMaterial color="#090E1C" roughness={0.35} metalness={0.6} transparent opacity={0.85} />
      </mesh>

      {/* Border frame */}
      <mesh position={[0, 0, -0.015]}>
        <ringGeometry args={[0.72, 0.74, 4]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} />
      </mesh>

      <instancedMesh ref={meshRef} args={[undefined, undefined, blocks.length]}>
        <boxGeometry args={[0.044, 0.044, 0.032]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.65}
          roughness={0.25}
          metalness={0.5}
        />
      </instancedMesh>

      {scanning && (
        <mesh ref={scanBeamRef} position={[0, 0, 0.03]}>
          <planeGeometry args={[1.28, 0.025]} />
          <meshBasicMaterial color="#22E6A1" transparent opacity={0.85} blending={THREE.AdditiveBlending} />
        </mesh>
      )}
    </group>
  );
};
