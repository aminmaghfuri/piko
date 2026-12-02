import { CHARACTER_PRESETS } from '../../data/characters';
import { createDefaultSchoolSchedule, createDefaultTasks } from '../../data/schedule';
import { audioSys } from '../../systems/audio';
import { getTodayKey } from '../../systems/storage';
import { AppSaveData, CharacterPresetId, ChildProfile } from '../../types/game';

interface UseProfileActionsArgs {
  saveData: AppSaveData;
  updateSave: (updater: (prev: AppSaveData) => AppSaveData) => void;
  setCurrentIsland: (islandNum: number) => void;
  startIsland: (islandNum: number, profileOverride?: ChildProfile) => void;
  onCloseParent: () => void;
}

/** Child profiles: selecting, styling, adding, and removing children. */
export function useProfileActions({
  saveData,
  updateSave,
  setCurrentIsland,
  startIsland,
  onCloseParent,
}: UseProfileActionsArgs) {
  const selectProfile = (childId: string, startImmediately = false) => {
    const found = saveData.children.find((c) => c.id === childId);
    if (!found) return;
    audioSys.coin();
    updateSave((prev) => ({ ...prev, activeChildId: childId }));
    setCurrentIsland(found.currentIsland || 1);
    if (startImmediately) {
      startIsland(found.currentIsland || 1, found);
    }
  };

  const selectCharacter = (chrId: CharacterPresetId) => {
    const preset = CHARACTER_PRESETS.find((p) => p.id === chrId) || CHARACTER_PRESETS[0];
    audioSys.coin();
    updateSave((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === prev.activeChildId
          ? { ...c, character: preset.id, avatar: preset.avatar }
          : c,
      ),
    }));
  };

  const selectColor = (color: string) => {
    audioSys.coin();
    updateSave((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === prev.activeChildId ? { ...c, color } : c,
      ),
    }));
  };

  const addChild = (
    name: string,
    grade: number,
    character: CharacterPresetId,
    color: string,
  ) => {
    const preset = CHARACTER_PRESETS.find((p) => p.id === character) || CHARACTER_PRESETS[0];
    const newChild: ChildProfile = {
      id: `c_${Date.now()}`,
      name,
      grade,
      avatar: preset.avatar,
      character: preset.id,
      color,
      score: 0,
      currentIsland: 1,
      unlockedIsland: 1,
      completedIslands: [],
      ownedItems: [],
      hat: 'cap',
      cape: false,
      turbo: false,
      lastDate: getTodayKey(),
      tasks: createDefaultTasks(),
      schoolSchedule: createDefaultSchoolSchedule(),
    };
    audioSys.ok();
    updateSave((prev) => ({
      ...prev,
      activeChildId: newChild.id,
      children: [...prev.children, newChild],
    }));
    setCurrentIsland(1);
  };

  const deleteChild = (childId: string) => {
    if (saveData.children.length <= 1) return;
    updateSave((prev) => {
      const remaining = prev.children.filter((c) => c.id !== childId);
      const nextActive =
        prev.activeChildId === childId ? remaining[0].id : prev.activeChildId;
      return { ...prev, activeChildId: nextActive, children: remaining };
    });
  };

  const switchAndPlayChild = (childId: string) => {
    onCloseParent();
    const child = saveData.children.find((c) => c.id === childId);
    if (child) {
      startIsland(child.currentIsland || 1, child);
    }
  };

  return {
    selectProfile,
    selectCharacter,
    selectColor,
    addChild,
    deleteChild,
    switchAndPlayChild,
  };
}
