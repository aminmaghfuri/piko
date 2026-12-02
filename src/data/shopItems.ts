import { FocusTimerPreset, ShopItem } from '../types/game';

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'crown',
    icon: '👑',
    name: 'Mahkota Emas',
    description: 'Mahkota raja/ratu pintar 3D!',
    cost: 150,
    type: 'hat',
  },
  {
    id: 'prop',
    icon: '🧢',
    name: 'Topi Baling-Baling',
    description: 'Baling-baling berputar di kepala!',
    cost: 250,
    type: 'hat',
  },
  {
    id: 'cape',
    icon: '🦸',
    name: 'Jubah Pahlawan',
    description: 'Jubah keren di punggung!',
    cost: 300,
    type: 'cape',
  },
  {
    id: 'turbo',
    icon: '⚡',
    name: 'Sepatu Turbo',
    description: 'Lari jauh lebih cepat di pulau!',
    cost: 200,
    type: 'turbo',
  },
];

export const FOCUS_PRESETS: FocusTimerPreset[] = [
  { minutes: 15, label: 'Belajar Fokus', reward: 30, icon: '📚' },
  { minutes: 10, label: 'Baca Buku', reward: 25, icon: '📖' },
  { minutes: 20, label: 'Main Sehat', reward: 0, icon: '🎮' },
  { minutes: 5, label: 'Istirahat Mata', reward: 10, icon: '👀' },
];
