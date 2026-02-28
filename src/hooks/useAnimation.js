import { useState, useCallback, useEffect } from 'react';

const DANCE_MODES = ['dance', 'bounce', 'spin'];

export function useAnimation() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [danceMode, setDanceMode] = useState('dance');

  const toggle = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const changeSpeed = useCallback((newSpeed) => {
    setSpeed(newSpeed);
  }, []);

  const nextDanceMode = useCallback(() => {
    setDanceMode((prev) => {
      const idx = DANCE_MODES.indexOf(prev);
      return DANCE_MODES[(idx + 1) % DANCE_MODES.length];
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggle]);

  const speedDuration = `${1.5 / speed}s`;

  return {
    isPlaying,
    speed,
    speedDuration,
    danceMode,
    danceModes: DANCE_MODES,
    toggle,
    changeSpeed,
    nextDanceMode,
    setDanceMode,
  };
}
