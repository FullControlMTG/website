'use client';

import { useEffect, useRef, useState } from 'react';
import { shareOrCopy } from '@/lib/share';

const STATUS_TEXT = { copied: 'Link copied', failed: 'Copy failed' };
const STATUS_MS = 2000;

// `url` must be absolute (build it with absoluteUrl from '@/lib/site').
export default function ShareButton({ url, title, text, className = '', label }) {
  const [status, setStatus] = useState('');
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleClick(e) {
    // Cards may sit inside clickable containers; keep the click on the button.
    e.preventDefault();
    e.stopPropagation();
    const result = await shareOrCopy(navigator, { url, title, text });
    const message = STATUS_TEXT[result];
    if (!message) return;
    setStatus(message);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), STATUS_MS);
  }

  return (
    <span className={`relative inline-flex ${className}`}>
      <button
        type="button"
        onClick={handleClick}
        aria-label={title ? `Share ${title}` : 'Share'}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-white/10 text-[#7dd3fc] transition-colors hover:border-[#7dd3fc]/50 hover:bg-white/5 hover:text-[#bae6fd] focus:outline-none focus-visible:border-[#7dd3fc]/70 ${
          label ? 'px-3 py-1.5 text-xs font-semibold' : 'p-1.5'
        }`}
      >
        <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 12v7a2 2 0 002 2h12a2 2 0 002-2v-7M16 6l-4-4m0 0L8 6m4-4v13" />
        </svg>
        {label && <span>{label}</span>}
      </button>
      <span
        aria-live="polite"
        role="status"
        className={`pointer-events-none absolute right-0 top-full z-10 mt-1 whitespace-nowrap rounded bg-[#0f3460] px-2 py-0.5 text-xs text-[#7dd3fc] shadow-lg transition-opacity ${
          status ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {status}
      </span>
    </span>
  );
}
