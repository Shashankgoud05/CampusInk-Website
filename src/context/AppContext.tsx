import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { GraphicsQuality } from '@/types';
import { useDeviceCapabilities } from '@/hooks/useDeviceCapabilities';

interface AppContextValue {
  quality: GraphicsQuality;
  setQuality: (q: GraphicsQuality) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  playClickTone: (freq?: number) => void;
  webglSupported: boolean;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  introCompleted: boolean;
  markIntroCompleted: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const caps = useDeviceCapabilities();
  const [quality, setQuality] = useState<GraphicsQuality>(caps.recommendedQuality);
  // Sound is disabled by default per specification
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [introCompleted, setIntroCompleted] = useState(() => {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem('campusink_intro_seen') === '1';
  });

  useEffect(() => {
    if (caps.prefersReducedMotion) {
      setQuality('performance');
    }
  }, [caps.prefersReducedMotion]);

  const markIntroCompleted = useCallback(() => {
    setIntroCompleted(true);
    try {
      sessionStorage.setItem('campusink_intro_seen', '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const playClickTone = useCallback(
    (freq = 640) => {
      if (!soundEnabled || typeof window === 'undefined') return;
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.09);
      } catch {
        // ignore audio context restrictions
      }
    },
    [soundEnabled]
  );

  return (
    <AppContext.Provider
      value={{
        quality,
        setQuality,
        soundEnabled,
        toggleSound,
        playClickTone,
        webglSupported: caps.webglSupported,
        isMobile: caps.isMobile,
        prefersReducedMotion: caps.prefersReducedMotion,
        introCompleted,
        markIntroCompleted,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
