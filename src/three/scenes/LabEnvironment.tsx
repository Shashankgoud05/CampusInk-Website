import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Sparkles, Float } from '@react-three/drei';
import { GraphicsQuality } from '@/types';

interface LabEnvironmentProps {
  quality: GraphicsQuality;
}

export const LabEnvironment: React.FC<LabEnvironmentProps> = ({ quality }) => {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const floatingDocs = useMemo(
    () => [
      { pos: [-3.4, 1.5, -2.2] as [number, number, number], rot: [0.2, 0.4, -0.1] as [number, number, number], color: '#00E5FF' },
      { pos: [3.6, 1.7, -2.5] as [number, number, number], rot: [-0.1, -0.35, 0.15] as [number, number, number], color: '#2563FF' },
      { pos: [-2.8, 2.3, -4.0] as [number, number, number], rot: [0.15, 0.2, 0.2] as [number, number, number], color: '#7957FF' },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.08;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.05;
  });

  return (
    <group>
      {/* Metallic Laboratory Platform */}
      <mesh position={[0, -1.24, 0]} receiveShadow>
        <cylinderGeometry args={[4.4, 4.7, 0.14, 64]} />
        <meshStandardMaterial color="#090E1B" roughness={0.28} metalness={0.85} />
      </mesh>

      {/* Glowing Platform Rim */}
      <mesh ref={ring1Ref} position={[0, -1.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.15, 4.2, 64]} />
        <meshBasicMaterial color="#00E5FF" transparent opacity={0.35} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, -1.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.8, 2.83, 48]} />
        <meshBasicMaterial color="#2563FF" transparent opacity={0.28} />
      </mesh>

      {/* Reflective Lab Floor */}
      <mesh position={[0, -1.32, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#05070D" roughness={0.35} metalness={0.75} />
      </mesh>

      {/* Ambient Cyan & Blue Particles */}
      {quality !== 'performance' && (
        <Sparkles
          count={quality === 'cinematic' ? 90 : 40}
          scale={[12, 6, 10]}
          size={1.6}
          speed={0.35}
          opacity={0.45}
          color="#00E5FF"
        />
      )}

      {/* Floating Document Sheets */}
      {quality !== 'performance' &&
        floatingDocs.map((doc, idx) => (
          <Float key={idx} speed={1.4} rotationIntensity={0.35} floatIntensity={0.55}>
            <mesh position={doc.pos} rotation={doc.rot}>
              <planeGeometry args={[0.52, 0.7]} />
              <meshStandardMaterial
                color="#0B1020"
                emissive={doc.color}
                emissiveIntensity={0.22}
                transparent
                opacity={0.75}
                roughness={0.2}
                side={THREE.DoubleSide}
              />
            </mesh>
          </Float>
        ))}
    </group>
  );
};
