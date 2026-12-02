import { useCallback } from 'react';
import { ISLAND_THEMES } from '../../data/islands';
import { audioSys } from '../../systems/audio';
import { IslandWorldEngine } from '../../three/organisms/IslandWorldEngine';
import { ActiveModal, AppSaveData, ChildProfile, CrystalChallenge } from '../../types/game';

interface UseIslandSessionArgs {
  updateSave: (updater: (prev: AppSaveData) => AppSaveData) => void;
  showBubble: (text: string, durationMs?: number) => void;
  activeChildRef: { current: ChildProfile };
  engineRef: { current: IslandWorldEngine | null };
  setCurrentIsland: (islandNum: number) => void;
  setCrystalsCollected: (count: number) => void;
  setIsWon: (won: boolean) => void;
  setActiveQuiz: (challenge: CrystalChallenge | null) => void;
  setActiveModal: (modal: ActiveModal) => void;
  setIsPlaying: (playing: boolean) => void;
}

/** Starting (or restarting) an island: resets progress, wakes the engine, greets the child. */
export function useIslandSession({
  updateSave,
  showBubble,
  activeChildRef,
  engineRef,
  setCurrentIsland,
  setCrystalsCollected,
  setIsWon,
  setActiveQuiz,
  setActiveModal,
  setIsPlaying,
}: UseIslandSessionArgs) {
  const startIsland = useCallback(
    (islandNum: number, profileOverride?: ChildProfile) => {
      audioSys.init();
      const targetIsland = Math.min(6, Math.max(1, islandNum));
      const child = profileOverride || activeChildRef.current;

      updateSave((prev) => ({
        ...prev,
        activeChildId: child.id,
        children: prev.children.map((c) =>
          c.id === child.id ? { ...c, currentIsland: targetIsland } : c,
        ),
      }));

      setCurrentIsland(targetIsland);
      setCrystalsCollected(0);
      setIsWon(false);
      setActiveQuiz(null);
      setActiveModal('none');
      setIsPlaying(true);

      engineRef.current?.startIsland(targetIsland, child.grade);
      engineRef.current?.syncPlayerStyle(
        child.character,
        child.color,
        child.hat,
        child.cape,
        child.turbo,
      );

      const theme = ISLAND_THEMES[targetIsland - 1];
      showBubble(
        `Pulau ${targetIsland}: ${theme.name}! Tiap kristal berisi 3-5 soal berpoin!`,
        7500,
      );
      audioSys.speak(`Selamat datang di ${theme.name}, ${child.name}!`);
    },
    [updateSave, showBubble],
  );

  return { startIsland };
}
