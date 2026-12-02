import { useCallback, useMemo, useRef, useState } from 'react';
import { loadSaveData, persistSaveData } from '../systems/storage';
import { AppSaveData, ChildProfile } from '../types/game';

/**
 * Owns the persisted save data: the active child profile, the list of
 * children, and the PIN. Every mutation goes through `updateSave`, which
 * applies the change and persists it in one step.
 */
export function useGameSave() {
  const [saveData, setSaveData] = useState<AppSaveData>(() => loadSaveData());

  const updateSave = useCallback((updater: (prev: AppSaveData) => AppSaveData) => {
    setSaveData((prev) => {
      const next = updater(prev);
      persistSaveData(next);
      return next;
    });
  }, []);

  const updatePin = useCallback(
    (newPin: string) => {
      updateSave((prev) => ({ ...prev, pin: newPin }));
      return true;
    },
    [updateSave],
  );

  const activeChild: ChildProfile = useMemo(
    () =>
      saveData.children.find((c) => c.id === saveData.activeChildId) ||
      saveData.children[0],
    [saveData],
  );

  // Refs for synchronous access inside 3D engine callbacks & timer handlers.
  const saveDataRef = useRef(saveData);
  saveDataRef.current = saveData;
  const activeChildRef = useRef(activeChild);
  activeChildRef.current = activeChild;

  return { saveData, updateSave, updatePin, activeChild, saveDataRef, activeChildRef };
}
