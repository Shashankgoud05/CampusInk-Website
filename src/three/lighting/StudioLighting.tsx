import React from 'react';
import { Environment, Lightformer, ContactShadows } from '@react-three/drei';
import { GraphicsQuality } from '@/types';

interface StudioLightingProps {
  quality: GraphicsQuality;
  accentColor?: string;
}

export const StudioLighting: React.FC<StudioLightingProps> = ({
  quality,
  accentColor = '#00E5FF',
}) => {
  return (
    <>
      <color attach="background" args={['#05070D']} />
      <fog attach="fog" args={['#05070D', 9, 26]} />

      <ambientLight intensity={0.35} color="#BFC8D6" />

      <directionalLight
        position={[5, 8, 6]}
        intensity={1.65}
        color="#F5F7FA"
        castShadow={quality !== 'performance'}
        shadow-mapSize={quality === 'cinematic' ? [2048, 2048] : [1024, 1024]}
        shadow-bias={-0.0004}
      />

      <pointLight position={[-4, 3, 4]} intensity={2.2} color="#2563FF" distance={14} />
      <pointLight position={[4, 2.5, -3]} intensity={2.0} color={accentColor} distance={14} />
      <spotLight
        position={[0, 7, 2]}
        angle={0.45}
        penumbra={0.8}
        intensity={1.8}
        color="#7957FF"
      />

      {/* Procedural Studio HDRI Environment (zero external HDR network dependency) */}
      <Environment resolution={quality === 'performance' ? 64 : 256}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#F5F7FA"
            scale={[10, 4, 1]}
            position={[0, 5, -4]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#00E5FF"
            scale={[6, 2, 1]}
            position={[-6, 2, 2]}
            rotation={[0, Math.PI / 2, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#2563FF"
            scale={[6, 2, 1]}
            position={[6, 2, 2]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.2}
            color="#7957FF"
            scale={4}
            position={[0, 6, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
        </group>
      </Environment>

      {quality !== 'performance' && (
        <ContactShadows
          position={[0, -1.18, 0]}
          opacity={0.55}
          scale={14}
          blur={2.4}
          far={4}
          color="#020409"
        />
      )}
    </>
  );
};
