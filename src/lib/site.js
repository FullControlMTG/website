export const SITE_URL = 'https://fullcontrolmtg.com';
export const SITE_NAME = 'FullControlMTG';
export const SITE_DESCRIPTION = 'Magic: The Gathering strategy, decklists, and gameplay content.';
export const BRAND_THEME_COLOR = '#7dd3fc';

export function absoluteUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}
