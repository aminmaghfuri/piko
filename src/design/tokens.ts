// Visual design tokens only (colors, radii, elevation, z-index).
// Game data lives in src/data/ — islands, characters, shop items, schedule.
export const DESIGN_TOKENS = {
  radius: {
    card: 'rounded-3xl',
    inner: 'rounded-2xl',
    control: 'rounded-xl',
    chip: 'rounded-lg',
  },
  elevation: {
    hud: 'shadow-[0_3px_0_rgba(0,0,0,0.22)]',
    card: 'shadow-[0_10px_0_#d97706,0_22px_45px_rgba(0,0,0,0.38)]',
    button: 'active:translate-y-[2px] transition-transform duration-150',
  },
  zIndex: {
    canvas: 0,
    hud: 10,
    controls: 15,
    quiz: 25,
    modal: 30,
    shop: 35,
    parent: 40,
    pin: 45,
  },
} as const;
