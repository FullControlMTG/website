export const MTG_COLORS = ['W', 'U', 'B', 'R', 'G'];
export const COLOR_NAMES = { W: 'White', U: 'Blue', B: 'Black', R: 'Red', G: 'Green' };

const MONO_THEME_COLORS = {
  W: '#f5efd6',
  U: '#2f7fd1',
  B: '#8b7a99', // muted violet-grey; true black is invisible on Discord dark mode
  R: '#e0442e',
  G: '#2e9e57',
};
const UNKNOWN_THEME_COLOR = '#7dd3fc';    // brand sky blue
const COLORLESS_THEME_COLOR = '#9ca3af';  // colorless silver
const MULTICOLOR_THEME_COLOR = '#d4af37'; // multicolor gold

// Returns: WUBRG-ordered, deduped, uppercase array; drops invalid entries.
// Returns null when raw is undefined/null or not an array (unknown).
export function normalizeColors(raw) {
  if (!Array.isArray(raw)) return null;
  const present = new Set(raw.map((c) => (typeof c === 'string' ? c.trim().toUpperCase() : c)));
  return MTG_COLORS.filter((c) => present.has(c));
}

// Returns the Discord bar / theme-color hex for a normalized colors value.
export function deckThemeColor(colors) {
  if (!colors) return UNKNOWN_THEME_COLOR;
  if (colors.length === 0) return COLORLESS_THEME_COLOR;
  if (colors.length === 1) return MONO_THEME_COLORS[colors[0]];
  return MULTICOLOR_THEME_COLOR;
}
