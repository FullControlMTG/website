const SHORT_DATE = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});

function toDate(value) {
  if (value == null || value === '') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatShortDate(value) {
  const date = toDate(value);
  return date ? SHORT_DATE.format(date) : null;
}

export function toIsoDate(value) {
  return toDate(value)?.toISOString();
}

export function postByline({ author, publishedOn } = {}) {
  return [author, formatShortDate(publishedOn)].filter(Boolean).join(' · ');
}

export function titleFontSize(title = '') {
  if (title.length <= 32) return 84;
  if (title.length <= 60) return 68;
  return 56;
}

// Satori measures text without Space Grotesk's ligatures but draws them, leaving a gap after each one.
export function breakLigatures(text) {
  return text.replace(/([ft])(?=[fijlľt])/g, '$1‌');
}
