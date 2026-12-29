import * as THREE from 'three';

export const PRINTER_MATERIALS = {
  matteChassis: new THREE.MeshStandardMaterial({
    color: '#0D121F',
    roughness: 0.42,
    metalness: 0.25,
  }),
  darkTrim: new THREE.MeshStandardMaterial({
    color: '#060911',
    roughness: 0.62,
    metalness: 0.15,
  }),
  metallicSilver: new THREE.MeshStandardMaterial({
    color: '#BFC8D6',
    roughness: 0.24,
    metalness: 0.88,
  }),
  brushedSteel: new THREE.MeshStandardMaterial({
    color: '#6C788E',
    roughness: 0.34,
    metalness: 0.82,
  }),
  smokedGlass: new THREE.MeshPhysicalMaterial({
    color: '#10182E',
    roughness: 0.1,
    metalness: 0.05,
    transmission: 0.62,
    transparent: true,
    opacity: 0.72,
    ior: 1.48,
    thickness: 0.2,
  }),
  paperSheet: new THREE.MeshStandardMaterial({
    color: '#F5F7FA',
    roughness: 0.78,
    metalness: 0.02,
    side: THREE.DoubleSide,
  }),
  rubberRoller: new THREE.MeshStandardMaterial({
    color: '#1A202C',
    roughness: 0.88,
    metalness: 0.05,
  }),
};
