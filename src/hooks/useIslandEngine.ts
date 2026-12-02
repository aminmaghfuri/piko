import { useEffect, useRef, useState } from 'react';
import { audioSys } from '../systems/audio';
import { IslandWorldEngine } from '../three/organisms/IslandWorldEngine';
import {
  AppSaveData,
  ChildProfile,
  CompassReadout,
  CrystalChallenge,
} from '../types/game';

interface UseIslandEngineArgs {
  activeChild: ChildProfile;
  activeChildRef: { current: ChildProfile };
  updateSave: (updater: (prev: AppSaveData) => AppSaveData) => void;
  anyOverlayOpen: boolean;
  setActiveQuiz: (challenge: CrystalChallenge | null) => void;
}

/**
 * Owns the Three.js island world: mounting the engine, play/pause state,
 * the current island, collected crystals, the compass readout, WebGL
 * context loss, and touch-device detection. Game rules (scores, quiz
 * progress) live in the feature hooks, not here.
 */
export function useIslandEngine({
  activeChild,
  activeChildRef,
  updateSave,
  anyOverlayOpen,
  setActiveQuiz,
}: UseIslandEngineArgs) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIsland, setCurrentIsland] = useState<number>(() => {
    const initial = activeChildRef.current;
    return initial.currentIsland || 1;
  });
  const [crystalsCollected, setCrystalsCollected] = useState(0);
  const [compass, setCompass] = useState<CompassReadout>({
    angleDeg: 0,
    distanceMeters: 0,
  });
  const [contextLost, setContextLost] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(() =>
    typeof window !== 'undefined'
      ? 'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth <= 900
      : false,
  );

  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<IslandWorldEngine | null>(null);

  // Refs for synchronous access inside 3D engine callbacks.
  const currentIslandRef = useRef(currentIsland);
  currentIslandRef.current = currentIsland;
  const crystalsRef = useRef(crystalsCollected);
  crystalsRef.current = crystalsCollected;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  // Sync engine pause state whenever modals or quiz open/close.
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.running = isPlaying;
    engine.paused = anyOverlayOpen || !isPlaying;
    if (anyOverlayOpen) {
      engine.clearMovementInput();
    }
  }, [isPlaying, anyOverlayOpen]);

  // Sync player 3D appearance & turbo speed when active child style changes.
  useEffect(() => {
    engineRef.current?.syncPlayerStyle(
      activeChild.character,
      activeChild.color,
      activeChild.hat,
      activeChild.cape,
      activeChild.turbo,
    );
  }, [
    activeChild.character,
    activeChild.color,
    activeChild.hat,
    activeChild.cape,
    activeChild.turbo,
  ]);

  // Mount Three.js IslandWorldEngine once.
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;

    const initialChild = activeChildRef.current;
    const engine = new IslandWorldEngine(
      container,
      {
        onCoinCollected: () => {
          audioSys.coin();
          updateSave((prev) => ({
            ...prev,
            children: prev.children.map((c) =>
              c.id === prev.activeChildId ? { ...c, score: c.score + 20 } : c,
            ),
          }));
        },
        onJump: () => {
          audioSys.jump();
        },
        onCrystalReached: (challenge) => {
          engineRef.current?.clearMovementInput();
          setActiveQuiz(challenge);
        },
        onCompassUpdate: (readout) => {
          setCompass(readout);
        },
        onContextLost: (lost) => {
          setContextLost(lost);
        },
      },
      initialChild.character,
      initialChild.color,
      initialChild.hat,
      initialChild.cape,
      initialChild.turbo,
      initialChild.currentIsland || 1,
      initialChild.grade || 1,
    );

    engineRef.current = engine;

    const handleResizeCheck = () => {
      setIsTouchDevice(
        'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 900,
      );
    };
    window.addEventListener('resize', handleResizeCheck);

    return () => {
      window.removeEventListener('resize', handleResizeCheck);
      engine.dispose();
      engineRef.current = null;
    };
    // Mount once; updateSave and setActiveQuiz are stable setters/callbacks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updateSave]);

  return {
    engineRef,
    canvasContainerRef,
    isPlaying,
    setIsPlaying,
    isPlayingRef,
    currentIsland,
    setCurrentIsland,
    currentIslandRef,
    crystalsCollected,
    setCrystalsCollected,
    crystalsRef,
    compass,
    contextLost,
    isTouchDevice,
  };
}
