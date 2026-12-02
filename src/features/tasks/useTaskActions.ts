import { audioSys } from '../../systems/audio';
import { IslandWorldEngine } from '../../three/organisms/IslandWorldEngine';
import { AppSaveData, ChildProfile, DayPeriod } from '../../types/game';

interface UseTaskActionsArgs {
  activeChild: ChildProfile;
  updateSave: (updater: (prev: AppSaveData) => AppSaveData) => void;
  engineRef: { current: IslandWorldEngine | null };
}

/** Daily tasks: toggling (+/-25 points), adding, deleting, and resetting. */
export function useTaskActions({ activeChild, updateSave, engineRef }: UseTaskActionsArgs) {
  const toggleTask = (taskId: string) => {
    const target = activeChild.tasks.find((t) => t.id === taskId);
    if (!target) return;
    const becomingDone = !target.done;
    if (becomingDone) {
      audioSys.coin();
      engineRef.current?.triggerCelebration(undefined, 0x38bdf8);
    }

    updateSave((prev) => ({
      ...prev,
      children: prev.children.map((c) => {
        if (c.id !== prev.activeChildId) return c;
        return {
          ...c,
          score: becomingDone ? c.score + 25 : Math.max(0, c.score - 25),
          tasks: c.tasks.map((t) =>
            t.id === taskId ? { ...t, done: becomingDone } : t,
          ),
        };
      }),
    }));
  };

  const deleteTask = (childId: string, taskId: string) => {
    updateSave((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === childId
          ? { ...c, tasks: c.tasks.filter((t) => t.id !== taskId) }
          : c,
      ),
    }));
  };

  const addTask = (
    childId: string,
    title: string,
    time: string,
    period: DayPeriod,
    prefixId: string,
  ) => {
    audioSys.coin();
    updateSave((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === childId
          ? {
              ...c,
              tasks: [
                ...c.tasks,
                {
                  id: `${prefixId}_${Date.now()}`,
                  title: `📌 ${title}`,
                  time,
                  period,
                  done: false,
                },
              ],
            }
          : c,
      ),
    }));
  };

  const resetChildTasks = (childId: string) =>
    updateSave((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === childId
          ? { ...c, tasks: c.tasks.map((t) => ({ ...t, done: false })) }
          : c,
      ),
    }));

  return { toggleTask, deleteTask, addTask, resetChildTasks };
}
