import type { useIslandSession } from '../../features/island/useIslandSession';
import type { useProfileActions } from '../../features/profile/useProfileActions';
import type { useQuizActions } from '../../features/quiz/useQuizActions';
import type { useSchoolActions } from '../../features/tasks/useSchoolActions';
import type { useShopActions } from '../../features/shop/useShopActions';
import type { useTaskActions } from '../../features/tasks/useTaskActions';
import type { useFocusTimer } from '../../hooks/useFocusTimer';
import type { useGameSave } from '../../hooks/useGameSave';
import type { useModalState } from '../../hooks/useModalState';
import type { useSound } from '../../hooks/useSound';
import { FeatureRequestModal } from './FeatureRequestModal';
import { PinPromptModal, ProfileSwitchModal, VictoryModal } from './GameFlowModals';
import { IslandMapModal } from './IslandMapModal';
import { ParentPanelModal } from './ParentPanelModal';
import { PikoAssistantModal } from './PikoAssistantModal';
import { QuizModal } from './QuizModal';
import { StyleShopModal } from './StyleShopModal';
import { TitleScreenModal } from './TitleScreenModal';

export interface GameModalsProps {
  save: ReturnType<typeof useGameSave>;
  modals: ReturnType<typeof useModalState>;
  timer: ReturnType<typeof useFocusTimer>;
  island: ReturnType<typeof useIslandSession>;
  profile: ReturnType<typeof useProfileActions>;
  shop: ReturnType<typeof useShopActions>;
  quiz: ReturnType<typeof useQuizActions>;
  tasks: ReturnType<typeof useTaskActions>;
  school: ReturnType<typeof useSchoolActions>;
  sound: ReturnType<typeof useSound>;
  isPlaying: boolean;
  currentIsland: number;
  crystalsCollected: number;
  onSpeakText: (text: string) => void;
}

/**
 * Visual composition of every modal in the game. Receives only state and
 * callbacks — no game logic, no audio, no storage access here.
 */
export function GameModals({
  save,
  modals,
  timer,
  island,
  profile,
  shop,
  quiz,
  tasks,
  school,
  sound,
  isPlaying,
  currentIsland,
  crystalsCollected,
  onSpeakText,
}: GameModalsProps) {
  const closeModal = () => modals.closeModal(isPlaying);

  return (
    <>
      <TitleScreenModal
        open={modals.activeModal === 'start'}
        childrenProfiles={save.saveData.children}
        activeChild={save.activeChild}
        onSelectProfile={(id) => profile.selectProfile(id, false)}
        onStartPlay={() => island.startIsland(save.activeChild.currentIsland || 1)}
        onOpenMap={() => modals.setActiveModal('map')}
        onExitChildMode={modals.requestExitChildMode}
      />

      <IslandMapModal
        open={modals.activeModal === 'map'}
        profile={save.activeChild}
        currentIsland={currentIsland}
        onSelectIsland={(islandId) => island.startIsland(islandId)}
        onClose={closeModal}
      />

      <StyleShopModal
        open={modals.activeModal === 'shop'}
        initialTab={modals.shopTab}
        profile={save.activeChild}
        onClose={closeModal}
        onSelectCharacter={profile.selectCharacter}
        onSelectColor={profile.selectColor}
        onShopAction={shop.handleShopAction}
      />

      <ProfileSwitchModal
        open={modals.activeModal === 'switch'}
        childrenProfiles={save.saveData.children}
        activeChildId={save.activeChild.id}
        onSelectProfile={(id) => profile.selectProfile(id, true)}
        onExitChildMode={modals.requestExitChildMode}
        onClose={closeModal}
      />

      <PikoAssistantModal
        open={modals.activeModal === 'assistant'}
        profile={save.activeChild}
        crystalsCollected={crystalsCollected}
        timer={timer.timer}
        onClose={closeModal}
        onToggleTask={tasks.toggleTask}
        onDeleteTask={(taskId) => tasks.deleteTask(save.activeChild.id, taskId)}
        onAddTask={(title, time, period) =>
          tasks.addTask(save.activeChild.id, title, time, period, 'ct')
        }
        onSelectTimerPreset={timer.selectTimerPreset}
        onToggleTimer={timer.toggleTimer}
        onResetTimer={timer.resetTimer}
        onSpeakText={onSpeakText}
      />

      <QuizModal
        challenge={modals.activeQuiz}
        onAnswerCorrect={quiz.handleQuizCorrect}
        onAnswerWrong={quiz.handleQuizWrong}
        onClose={quiz.handleQuizClose}
      />

      <VictoryModal
        open={modals.activeModal === 'win'}
        islandId={currentIsland}
        profileName={save.activeChild.name}
        score={save.activeChild.score}
        onNextIsland={() => island.startIsland(currentIsland < 6 ? currentIsland + 1 : 1)}
        onOpenMap={modals.openMapAfterWin}
        onReplayIsland={() => island.startIsland(currentIsland)}
      />

      <PinPromptModal
        open={modals.pinPromptOpen}
        expectedPin={save.saveData.pin}
        onSuccess={modals.unlockParentPanel}
        onWrongPin={sound.playNo}
        onCancel={() => modals.setPinPromptOpen(false)}
      />

      <ParentPanelModal
        open={modals.parentOpen}
        initialTab={modals.parentTab}
        childrenProfiles={save.saveData.children}
        activeChildId={save.activeChild.id}
        onEnterChildMode={() => modals.enterChildMode(isPlaying)}
        onSwitchAndPlayChild={profile.switchAndPlayChild}
        onAddChild={profile.addChild}
        onDeleteChild={profile.deleteChild}
        onResetChildTasks={tasks.resetChildTasks}
        onAddChildTask={(childId, title, time, period) =>
          tasks.addTask(childId, title, time, period, 'pt')
        }
        onDeleteChildTask={tasks.deleteTask}
        onAddSchoolSubject={school.addSchoolSubject}
        onDeleteSchoolSubject={school.deleteSchoolSubject}
        onUpdatePin={save.updatePin}
        onRequestFeature={() => modals.setActiveModal('feature-request')}
      />

      <FeatureRequestModal
        open={modals.activeModal === 'feature-request'}
        onClose={modals.closeAllModals}
        defaultSender={save.activeChild.name}
      />
    </>
  );
}
