import { useEffect, useState } from 'react';
import { GraphicsQuality } from '@/types';

export interface DeviceCapabilities {
  webglSupported: boolean;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  recommendedQuality: GraphicsQuality;
}

export function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const [caps, setCaps] = useState<DeviceCapabilities>(() => {
    const isMobile = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
    const prefersReducedMotion =
      typeof window !== 'undefined'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;
    const webglSupported = detectWebGL();
    const envDefault = (import.meta.env.VITE_DEFAULT_GRAPHICS_QUALITY as GraphicsQuality) || 'cinematic';

    return {
      webglSupported,
      isMobile,
      prefersReducedMotion,
      recommendedQuality: prefersReducedMotion || isMobile ? 'balanced' : envDefault,
    };
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onResize = () => {
      setCaps((prev) => ({
        ...prev,
        isMobile: window.innerWidth < 768,
      }));
    };
    const onMotionChange = (e: MediaQueryListEvent) => {
      setCaps((prev) => ({
        ...prev,
        prefersReducedMotion: e.matches,
      }));
    };

    window.addEventListener('resize', onResize, { passive: true });
    mq.addEventListener('change', onMotionChange);
    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onMotionChange);
    };
  }, []);

  return caps;
}
