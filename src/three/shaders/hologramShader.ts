import * as THREE from 'three';

export const hologramVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const hologramFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.2);

    float scanline = sin(vUv.y * 80.0 - uTime * 4.5) * 0.5 + 0.5;
    float pulse = sin(uTime * 2.0 + vUv.y * 6.0) * 0.15 + 0.85;

    float alpha = (fresnel * 0.75 + scanline * 0.25) * uOpacity * pulse;
    vec3 finalColor = uColor * (1.1 + fresnel * 0.6);

    gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.92));
  }
`;

export const dataStreamVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const dataStreamFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uSpeed;
  varying vec2 vUv;

  void main() {
    float wave = fract(vUv.x * 3.0 - uTime * uSpeed);
    float packet = smoothstep(0.0, 0.15, wave) * (1.0 - smoothstep(0.25, 0.55, wave));
    float baseLine = 0.18;
    float intensity = baseLine + packet * 0.82;
    vec3 color = mix(uColorA, uColorB, packet);
    gl_FragColor = vec4(color * (1.0 + packet * 0.8), intensity);
  }
`;

export function createHologramMaterial(color = '#00E5FF', opacity = 0.65): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: hologramVertexShader,
    fragmentShader: hologramFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

export function createDataStreamMaterial(
  colorA = '#2563FF',
  colorB = '#00E5FF',
  speed = 0.9
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: dataStreamVertexShader,
    fragmentShader: dataStreamFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uSpeed: { value: speed },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
