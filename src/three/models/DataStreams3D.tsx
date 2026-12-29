import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createDataStreamMaterial } from '@/three/shaders/hologramShader';

interface DataStreams3DProps {
  phonePos: [number, number, number];
  laptopPos: [number, number, number];
  printerPos: [number, number, number];
  active?: boolean;
  showUsbCable?: boolean;
}

export const DataStreams3D: React.FC<DataStreams3DProps> = ({
  phonePos,
  laptopPos,
  printerPos,
  active = true,
  showUsbCable = true,
}) => {
  const phoneToLaptopMat = useMemo(() => createDataStreamMaterial('#00E5FF', '#22E6A1', 1.1), []);
  const laptopToPrinterMat = useMemo(() => createDataStreamMaterial('#2563FF', '#00E5FF', 1.3), []);
  const packet1Ref = useRef<THREE.Mesh>(null);
  const packet2Ref = useRef<THREE.Mesh>(null);

  const phoneToLaptopCurve = useMemo(() => {
    const p1 = new THREE.Vector3(...phonePos);
    const p2 = new THREE.Vector3(...laptopPos).add(new THREE.Vector3(0, 0.4, 0));
    const mid = p1.clone().lerp(p2, 0.5).add(new THREE.Vector3(0, 0.85, 0.35));
    return new THREE.CatmullRomCurve3([p1, mid, p2]);
  }, [phonePos, laptopPos]);

  const laptopToPrinterCurve = useMemo(() => {
    const p1 = new THREE.Vector3(...laptopPos).add(new THREE.Vector3(0.4, 0.1, 0));
    const p2 = new THREE.Vector3(...printerPos).add(new THREE.Vector3(-0.9, 0, -0.35));
    const mid = p1.clone().lerp(p2, 0.5).add(new THREE.Vector3(0, 0.55, -0.25));
    return new THREE.CatmullRomCurve3([p1, mid, p2]);
  }, [laptopPos, printerPos]);

  const usbCableCurve = useMemo(() => {
    const p1 = new THREE.Vector3(...laptopPos).add(new THREE.Vector3(-0.6, 0.02, -0.2));
    const p2 = new THREE.Vector3(...printerPos).add(new THREE.Vector3(-1.1, -0.1, -0.45));
    const mid1 = p1.clone().lerp(p2, 0.35).add(new THREE.Vector3(-0.2, -0.28, 0.25));
    const mid2 = p1.clone().lerp(p2, 0.7).add(new THREE.Vector3(-0.15, -0.26, -0.15));
    return new THREE.CatmullRomCurve3([p1, mid1, mid2, p2]);
  }, [laptopPos, printerPos]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    phoneToLaptopMat.uniforms.uTime.value = t;
    laptopToPrinterMat.uniforms.uTime.value = t;

    if (active) {
      if (packet1Ref.current) {
        const pt = phoneToLaptopCurve.getPointAt((t * 0.45) % 1);
        packet1Ref.current.position.copy(pt);
      }
      if (packet2Ref.current) {
        const pt = laptopToPrinterCurve.getPointAt((t * 0.55 + 0.4) % 1);
        packet2Ref.current.position.copy(pt);
      }
    }
  });

  return (
    <group>
      {active && (
        <>
          <mesh material={phoneToLaptopMat}>
            <tubeGeometry args={[phoneToLaptopCurve, 48, 0.016, 8, false]} />
          </mesh>
          <mesh material={laptopToPrinterMat}>
            <tubeGeometry args={[laptopToPrinterCurve, 48, 0.016, 8, false]} />
          </mesh>

          {/* Moving Digital Data Packets */}
          <mesh ref={packet1Ref}>
            <octahedronGeometry args={[0.055, 0]} />
            <meshBasicMaterial color="#00E5FF" />
          </mesh>
          <mesh ref={packet2Ref}>
            <octahedronGeometry args={[0.055, 0]} />
            <meshBasicMaterial color="#22E6A1" />
          </mesh>
        </>
      )}

      {/* Physical USB Cable */}
      {showUsbCable && (
        <mesh>
          <tubeGeometry args={[usbCableCurve, 40, 0.022, 10, false]} />
          <meshStandardMaterial color="#182235" roughness={0.5} metalness={0.35} />
        </mesh>
      )}
    </group>
  );
};
