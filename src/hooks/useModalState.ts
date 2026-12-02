import { useState } from 'react';
import { ActiveModal, CrystalChallenge } from '../types/game';

export type ShopTab = 'character' | 'accessories';
export type ParentTab = 'children' | 'schedule' | 'school' | 'settings';

/**
 * Which overlay is open: title screen, map, shop, profile switch, Piko
 * assistant, victory, PIN prompt, parent panel, feature request, or a quiz.
 * Only one "main" modal is active at a time; the PIN prompt, parent panel
 * and quiz can overlay it.
 */
export function useModalState() {
  const [activeModal, setActiveModal] = useState<ActiveModal>('start');
  const [shopTab, setShopTab] = useState<ShopTab>('character');
  const [pinPromptOpen, setPinPromptOpen] = useState(false);
  const [parentOpen, setParentOpen] = useState(false);
  const [parentTab, setParentTab] = useState<ParentTab>('children');
  const [activeQuiz, setActiveQuiz] = useState<CrystalChallenge | null>(null);
  const [isWon, setIsWon] = useState(false);

  const anyOverlayOpen =
    activeModal !== 'none' ||
    pinPromptOpen ||
    parentOpen ||
    activeQuiz !== null ||
    isWon;

  /** Close the current modal: back to the game, or to the title screen when idle. */
  const closeModal = (isPlaying: boolean) =>
    setActiveModal(isPlaying ? 'none' : 'start');

  /** Close the current modal unconditionally (feature request flow). */
  const closeAllModals = () => setActiveModal('none');

  const openShop = () => {
    setShopTab('character');
    setActiveModal('shop');
  };

  const openMapAfterWin = () => {
    setIsWon(false);
    setActiveModal('map');
  };

  /** PIN accepted: leave child mode and open the parent panel. */
  const unlockParentPanel = () => {
    setPinPromptOpen(false);
    setActiveModal('none');
    setParentOpen(true);
  };

  /** Leaving child mode asks for the parent PIN first. */
  const requestExitChildMode = () => {
    setParentTab('children');
    setPinPromptOpen(true);
  };

  /** Back to child mode from the parent panel. */
  const enterChildMode = (isPlaying: boolean) => {
    setParentOpen(false);
    if (!isPlaying) {
      setActiveModal('start');
    }
  };

  return {
    activeModal,
    setActiveModal,
    shopTab,
    setShopTab,
    pinPromptOpen,
    setPinPromptOpen,
    parentOpen,
    setParentOpen,
    parentTab,
    setParentTab,
    activeQuiz,
    setActiveQuiz,
    isWon,
    setIsWon,
    anyOverlayOpen,
    closeModal,
    closeAllModals,
    openShop,
    openMapAfterWin,
    unlockParentPanel,
    requestExitChildMode,
    enterChildMode,
  };
}
