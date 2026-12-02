import { GameHud } from './components/organisms/GameHud';
import { GameModals } from './components/organisms/GameModals';
import { GameShellTemplate } from './components/templates/GameShellTemplate';
import { useIslandSession } from './features/island/useIslandSession';
import { useProfileActions } from './features/profile/useProfileActions';
import { useQuizActions } from './features/quiz/useQuizActions';
import { useShopActions } from './features/shop/useShopActions';
import { useSchoolActions } from './features/tasks/useSchoolActions';
import { useTaskActions } from './features/tasks/useTaskActions';
import { useFocusTimer } from './hooks/useFocusTimer';
import { useGameSave } from './hooks/useGameSave';
import { useIslandEngine } from './hooks/useIslandEngine';
import { useKeyboardControls } from './hooks/useKeyboardControls';
import { useModalState } from './hooks/useModalState';
import { usePikoBubble } from './hooks/usePikoBubble';
import { useSound } from './hooks/useSound';

/**
 * Composition only. All state lives in hooks, all rules in features,
 * all content in data — this file just wires them into the shell, HUD,
 * and modals.
 */
export default function App() {
  const save = useGameSave();
  const bubble = usePikoBubble();
  const modals = useModalState();
  const sound = useSound();

  const engine = useIslandEngine({
    activeChild: save.activeChild,
    activeChildRef: save.activeChildRef,
    updateSave: save.updateSave,
    anyOverlayOpen: modals.anyOverlayOpen,
    setActiveQuiz: modals.setActiveQuiz,
  });

  const timer = useFocusTimer({
    updateSave: save.updateSave,
    showBubble: bubble.showBubble,
    activeChildRef: save.activeChildRef,
  });

  const island = useIslandSession({
    updateSave: save.updateSave,
    showBubble: bubble.showBubble,
    activeChildRef: save.activeChildRef,
    engineRef: engine.engineRef,
    setCurrentIsland: engine.setCurrentIsland,
    setCrystalsCollected: engine.setCrystalsCollected,
    setIsWon: modals.setIsWon,
    setActiveQuiz: modals.setActiveQuiz,
    setActiveModal: modals.setActiveModal,
    setIsPlaying: engine.setIsPlaying,
  });

  const profile = useProfileActions({
    saveData: save.saveData,
    updateSave: save.updateSave,
    setCurrentIsland: engine.setCurrentIsland,
    startIsland: island.startIsland,
    onCloseParent: () => modals.setParentOpen(false),
  });

  const shop = useShopActions({
    activeChild: save.activeChild,
    updateSave: save.updateSave,
    showBubble: bubble.showBubble,
  });

  const quiz = useQuizActions({
    activeQuiz: modals.activeQuiz,
    updateSave: save.updateSave,
    crystalsRef: engine.crystalsRef,
    currentIslandRef: engine.currentIslandRef,
    engineRef: engine.engineRef,
    setCrystalsCollected: engine.setCrystalsCollected,
    setActiveQuiz: modals.setActiveQuiz,
    setIsWon: modals.setIsWon,
    setActiveModal: modals.setActiveModal,
  });

  const tasks = useTaskActions({
    activeChild: save.activeChild,
    updateSave: save.updateSave,
    engineRef: engine.engineRef,
  });

  const school = useSchoolActions({ updateSave: save.updateSave });

  useKeyboardControls({
    engineRef: engine.engineRef,
    isPlayingRef: engine.isPlayingRef,
    activeQuiz: modals.activeQuiz,
    setActiveModal: modals.setActiveModal,
  });

  const openAssistant = () => {
    bubble.setPikoBubbleText(null);
    modals.setActiveModal('assistant');
  };

  return (
    <GameShellTemplate
      canvasContainerRef={engine.canvasContainerRef}
      contextLost={engine.contextLost}
      hudLayer={
        <GameHud
          profile={save.activeChild}
          currentIsland={engine.currentIsland}
          crystalsCollected={engine.crystalsCollected}
          compass={engine.compass}
          timer={timer.timer}
          soundEnabled={sound.soundEnabled}
          pikoBubbleText={bubble.pikoBubbleText}
          showTouchControls={engine.isTouchDevice}
          onOpenProfileSwitch={() => modals.setActiveModal('switch')}
          onOpenMap={() => modals.setActiveModal('map')}
          onOpenShop={modals.openShop}
          onOpenAssistant={openAssistant}
          onExitChildMode={modals.requestExitChildMode}
          onToggleSound={sound.toggleSound}
          onSpeakBubble={() => {
            if (bubble.pikoBubbleText) bubble.speak(bubble.pikoBubbleText);
          }}
          onCloseBubble={() => bubble.setPikoBubbleText(null)}
          onJoystickChange={(active, x, y) => {
            if (!engine.engineRef.current) return;
            engine.engineRef.current.input.joyActive = active;
            engine.engineRef.current.input.joyX = x;
            engine.engineRef.current.input.joyY = y;
          }}
          onJumpChange={(pressed) => {
            if (!engine.engineRef.current) return;
            engine.engineRef.current.input.jump = pressed;
          }}
          onZoomIn={() => engine.engineRef.current?.zoomIn()}
          onZoomOut={() => engine.engineRef.current?.zoomOut()}
        />
      }
      modalLayer={
        <GameModals
          save={save}
          modals={modals}
          timer={timer}
          island={island}
          profile={profile}
          shop={shop}
          quiz={quiz}
          tasks={tasks}
          school={school}
          sound={sound}
          isPlaying={engine.isPlaying}
          currentIsland={engine.currentIsland}
          crystalsCollected={engine.crystalsCollected}
          onSpeakText={bubble.speak}
        />
      }
    />
  );
}
