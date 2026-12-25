// Native share sheet when available, otherwise copy the link.
// Returns 'shared' | 'cancelled' | 'copied' | 'failed'.
export async function shareOrCopy(nav, { url, title, text }) {
  if (typeof nav?.share === 'function') {
    try {
      await nav.share({ url, title, text });
      return 'shared';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
      // Share failed for another reason (e.g. not allowed) — fall back to copying.
    }
  }
  try {
    await nav.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'failed';
  }
}
