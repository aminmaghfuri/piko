import { audioSys } from '../../systems/audio';
import { IslandWorldEngine } from '../../three/organisms/IslandWorldEngine';
import { ActiveModal, AppSaveData, CrystalChallenge } from '../../types/game';

interface UseQuizActionsArgs {
  activeQuiz: CrystalChallenge | null;
  updateSave: (updater: (prev: AppSaveData) => AppSaveData) => void;
  crystalsRef: { current: number };
  currentIslandRef: { current: number };
  engineRef: { current: IslandWorldEngine | null };
  setCrystalsCollected: (count: number) => void;
  setActiveQuiz: (challenge: CrystalChallenge | null) => void;
  setIsWon: (won: boolean) => void;
  setActiveModal: (modal: ActiveModal) => void;
}

/**
 * Quiz answers: points per correct answer, crystal completion, and the
 * island win once all 12 crystals are collected (unlocking the next island).
 */
export function useQuizActions({
  activeQuiz,
  updateSave,
  crystalsRef,
  currentIslandRef,
  engineRef,
  setCrystalsCollected,
  setActiveQuiz,
  setIsWon,
  setActiveModal,
}: UseQuizActionsArgs) {
  const handleQuizCorrect = (
    crystalIndex: number,
    pointsEarned: number,
    isFinalQuestion: boolean,
  ) => {
    updateSave((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === prev.activeChildId ? { ...c, score: c.score + pointsEarned } : c,
      ),
    }));

    engineRef.current?.advanceCrystalQuestion(crystalIndex);

    if (!isFinalQuestion) {
      audioSys.coin();
      return;
    }

    audioSys.ok();
    engineRef.current?.completeCrystal(crystalIndex);
    const nextCount = crystalsRef.current + 1;
    setCrystalsCollected(nextCount);

    window.setTimeout(() => {
      setActiveQuiz(null);
      if (nextCount >= 12) {
        audioSys.win();
        const isl = currentIslandRef.current;
        updateSave((prev) => ({
          ...prev,
          children: prev.children.map((c) => {
            if (c.id !== prev.activeChildId) return c;
            const doneList = c.completedIslands.includes(isl)
              ? c.completedIslands
              : [...c.completedIslands, isl];
            const nextUnlocked =
              isl < 6 && c.unlockedIsland < isl + 1 ? isl + 1 : c.unlockedIsland;
            return {
              ...c,
              completedIslands: doneList,
              unlockedIsland: nextUnlocked,
            };
          }),
        }));
        setIsWon(true);
        setActiveModal('win');
      }
    }, 950);
  };

  /** Wrong answer: a short "no" sound, no score change. */
  const handleQuizWrong = () => {
    audioSys.no();
  };

  /** Closing a quiz early puts its crystal on cooldown. */
  const handleQuizClose = () => {
    if (activeQuiz) {
      engineRef.current?.setCrystalCooldown(activeQuiz.index, true);
    }
    setActiveQuiz(null);
  };

  return { handleQuizCorrect, handleQuizWrong, handleQuizClose };
}
