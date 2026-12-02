import { useState } from 'react';
import { audioSys } from '../systems/audio';

/** Global sound on/off switch. Mirrors the flag on the audio system. */
export function useSound() {
  const [soundEnabled, setSoundEnabled] = useState(true);

  const toggleSound = () => {
    const next = !soundEnabled;
    audioSys.enabled = next;
    setSoundEnabled(next);
  };

  /** Short "wrong answer / denied" sound, e.g. a wrong PIN. */
  const playNo = () => {
    audioSys.no();
  };

  return { soundEnabled, toggleSound, playNo };
}
