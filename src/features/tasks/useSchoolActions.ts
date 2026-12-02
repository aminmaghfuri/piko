import { audioSys } from '../../systems/audio';
import { AppSaveData, SchoolDay } from '../../types/game';

interface UseSchoolActionsArgs {
  updateSave: (updater: (prev: AppSaveData) => AppSaveData) => void;
}

/** School schedule entries, managed from the parent panel. */
export function useSchoolActions({ updateSave }: UseSchoolActionsArgs) {
  const addSchoolSubject = (
    childId: string,
    day: SchoolDay,
    subject: string,
    startTime: string,
    endTime: string,
    note?: string,
  ) => {
    audioSys.coin();
    updateSave((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === childId
          ? {
              ...c,
              schoolSchedule: [
                ...(c.schoolSchedule || []),
                {
                  id: `sc_${Date.now()}`,
                  day,
                  subject: `📚 ${subject}`,
                  startTime,
                  endTime,
                  note,
                },
              ],
            }
          : c,
      ),
    }));
  };

  const deleteSchoolSubject = (childId: string, subjectId: string) => {
    updateSave((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === childId
          ? {
              ...c,
              schoolSchedule: (c.schoolSchedule || []).filter(
                (s) => s.id !== subjectId,
              ),
            }
          : c,
      ),
    }));
  };

  return { addSchoolSubject, deleteSchoolSubject };
}
