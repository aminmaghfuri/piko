import { useEffect, useState } from 'react';
import { audioSys } from '../systems/audio';
import { AppSaveData, ChildProfile, FocusTimerPreset, TimerState } from '../types/game';

interface UseFocusTimerArgs {
  updateSave: (updater: (prev: AppSaveData) => AppSaveData) => void;
  showBubble: (text: string, durationMs?: number) => void;
  activeChildRef: { current: ChildProfile };
}

/**
 * The focus timer (Belajar Fokus, Baca Buku, ...). When it hits zero it
 * plays the win sound, awards the preset's point bonus, and announces it
 * through Piko's bubble and voice.
 */
export function useFocusTimer({ updateSave, showBubble, activeChildRef }: UseFocusTimerArgs) {
  const [timer, setTimer] = useState<TimerState>({
    totalSeconds: 900,
    remainingSeconds: 900,
    label: 'Belajar Fokus',
    reward: 30,
    running: false,
    endTimestamp: 0,
  });

  // Focus timer interval.
  useEffect(() => {
    if (!timer.running) return;
    const interval = window.setInterval(() => {
      setTimer((prev) => {
        if (!prev.running) return prev;
        const left = Math.max(0, Math.ceil((prev.endTimestamp - Date.now()) / 1000));
        if (left === prev.remainingSeconds) return prev;
        if (left === 0) {
          audioSys.win();
          const child = activeChildRef.current;
          let msg = `Waktu ${prev.label} ${child.name} selesai!`;
          if (prev.reward > 0) {
            updateSave((s) => ({
              ...s,
              children: s.children.map((c) =>
                c.id === s.activeChildId ? { ...c, score: c.score + prev.reward } : c,
              ),
            }));
            msg += ` Bonus +${prev.reward} Poin!`;
          }
          showBubble(msg, 10000);
          audioSys.speak(msg);
          return { ...prev, remainingSeconds: 0, running: false };
        }
        return { ...prev, remainingSeconds: left };
      });
    }, 250);
    return () => window.clearInterval(interval);
  }, [timer.running, updateSave, showBubble]);

  const selectTimerPreset = (preset: FocusTimerPreset) =>
    setTimer({
      totalSeconds: preset.minutes * 60,
      remainingSeconds: preset.minutes * 60,
      label: preset.label,
      reward: preset.reward,
      running: false,
      endTimestamp: 0,
    });

  const toggleTimer = () =>
    setTimer((prev) => {
      if (prev.running) return { ...prev, running: false };
      const rem = prev.remainingSeconds <= 0 ? prev.totalSeconds : prev.remainingSeconds;
      return {
        ...prev,
        remainingSeconds: rem,
        endTimestamp: Date.now() + rem * 1000,
        running: true,
      };
    });

  const resetTimer = () =>
    setTimer((prev) => ({
      ...prev,
      remainingSeconds: prev.totalSeconds,
      running: false,
    }));

  return { timer, selectTimerPreset, toggleTimer, resetTimer };
}
