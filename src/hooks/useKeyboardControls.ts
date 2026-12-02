import { useEffect } from 'react';
import type React from 'react';
import { IslandWorldEngine } from '../three/organisms/IslandWorldEngine';
import { ActiveModal, CrystalChallenge } from '../types/game';

interface UseKeyboardControlsArgs {
  engineRef: { current: IslandWorldEngine | null };
  isPlayingRef: { current: boolean };
  activeQuiz: CrystalChallenge | null;
  setActiveModal: React.Dispatch<React.SetStateAction<ActiveModal>>;
}

/**
 * Keyboard & window-blur controls: WASD/arrows to move, Q/E to rotate,
 * Shift to sprint, Space to jump, M to toggle the Piko assistant.
 * Ignored while typing in an input, and movement input is cleared on blur.
 */
export function useKeyboardControls({
  engineRef,
  isPlayingRef,
  activeQuiz,
  setActiveModal,
}: UseKeyboardControlsArgs) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      const engine = engineRef.current;
      const k = e.key.toLowerCase();

      if (k === 'm' && isPlayingRef.current && !activeQuiz) {
        setActiveModal((prev) => (prev === 'assistant' ? 'none' : 'assistant'));
        return;
      }

      if (!engine) return;
      if (k === 'w' || e.key === 'ArrowUp') engine.input.up = true;
      if (k === 's' || e.key === 'ArrowDown') engine.input.down = true;
      if (k === 'a' || e.key === 'ArrowLeft') engine.input.left = true;
      if (k === 'd' || e.key === 'ArrowRight') engine.input.right = true;
      if (k === 'q') engine.input.rotateLeft = true;
      if (k === 'e') engine.input.rotateRight = true;
      if (e.key === 'Shift') engine.input.sprint = true;
      if (e.code === 'Space') {
        if (isPlayingRef.current && !engine.paused) {
          e.preventDefault();
        }
        engine.input.jump = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') engine.input.up = false;
      if (k === 's' || e.key === 'ArrowDown') engine.input.down = false;
      if (k === 'a' || e.key === 'ArrowLeft') engine.input.left = false;
      if (k === 'd' || e.key === 'ArrowRight') engine.input.right = false;
      if (k === 'q') engine.input.rotateLeft = false;
      if (k === 'e') engine.input.rotateRight = false;
      if (e.key === 'Shift') engine.input.sprint = false;
      if (e.code === 'Space') engine.input.jump = false;
    };

    const onBlur = () => {
      engineRef.current?.clearMovementInput();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [activeQuiz]);
}
