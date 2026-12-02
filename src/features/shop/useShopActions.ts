import { audioSys } from '../../systems/audio';
import { AppSaveData, ChildProfile, ShopItem } from '../../types/game';

interface UseShopActionsArgs {
  activeChild: ChildProfile;
  updateSave: (updater: (prev: AppSaveData) => AppSaveData) => void;
  showBubble: (text: string, durationMs?: number) => void;
}

/**
 * The style shop: buying hats, capes, and turbo shoes with points, or
 * toggling an already-owned item. Hats toggle back to the default cap.
 */
export function useShopActions({ activeChild, updateSave, showBubble }: UseShopActionsArgs) {
  const handleShopAction = (item: ShopItem) => {
    const owned = activeChild.ownedItems.includes(item.id);
    if (!owned && activeChild.score < item.cost) {
      audioSys.no();
      showBubble(
        'Poin belum cukup! Ayo jawab kuis kristal, ambil koin, atau selesaikan jadwal Piko!',
        5000,
      );
      return;
    }

    if (!owned) {
      audioSys.ok();
    } else {
      audioSys.coin();
    }

    updateSave((prev) => ({
      ...prev,
      children: prev.children.map((c) => {
        if (c.id !== prev.activeChildId) return c;
        const nextOwned = owned ? c.ownedItems : [...c.ownedItems, item.id];
        const nextScore = owned ? c.score : c.score - item.cost;
        let nextHat = c.hat;
        let nextCape = c.cape;
        let nextTurbo = c.turbo;
        if (item.type === 'hat' && (item.id === 'crown' || item.id === 'prop')) {
          nextHat = c.hat === item.id ? 'cap' : item.id;
        } else if (item.type === 'cape') {
          nextCape = !c.cape;
        } else if (item.type === 'turbo') {
          nextTurbo = !c.turbo;
        }
        return {
          ...c,
          score: nextScore,
          ownedItems: nextOwned,
          hat: nextHat,
          cape: nextCape,
          turbo: nextTurbo,
        };
      }),
    }));
  };

  return { handleShopAction };
}
