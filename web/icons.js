// Inline SVG icons.
const STROKE = 'stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"';
const svg = (size, shapes) => `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">${shapes}</svg>`;
const iconText = (y, size, text) =>
  `<text x="50" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="#fff">${text}</text>`;

/** One icon per phase, in phase order. */
const PHASE_ICONS = [
  `<rect x="18" y="24" width="64" height="42" rx="5" ${STROKE}/><path d="M8 76H92" ${STROKE}/>${iconText(54, 25, 'TS')}`,
  `<rect x="14" y="20" width="72" height="56" rx="6" ${STROKE}/><path d="M14 36H86M25 28h1M34 28h1" ${STROKE}/><path d="M46 46l26 10-11 4-4 11z" fill="#fff"/>`,
  `<path d="M50 18L86 36 50 54 14 36ZM14 51L50 69 86 51M14 66L50 84 86 66" ${STROKE}/>`,
  `<path d="M30 72a17 17 0 0 1-1-34 23 23 0 0 1 44-2 18 18 0 0 1 0 36Z" ${STROKE}/>${iconText(63, 21, 'API')}`,
  `<circle cx="43" cy="43" r="25" ${STROKE}/><path d="M62 62L84 84M32 44l8 8 15-17" ${STROKE}/>`,
  `<circle cx="24" cy="50" r="10" ${STROKE}/><circle cx="76" cy="26" r="10" ${STROKE}/><circle cx="76" cy="74" r="10" ${STROKE}/><path d="M34 46L66 30M34 54L66 70" ${STROKE}/>`,
  `<path d="M50 12C68 26 70 48 64 66H36C30 48 32 26 50 12ZM36 50L22 66 35 70M64 50L78 66 65 70M44 78L50 90 56 78" ${STROKE}/><circle cx="50" cy="40" r="7" ${STROKE}/>`,
].map((shapes) => svg(100, shapes));

const ICONS = {
  sun: svg(
    24,
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  ),
  moon: svg(24, '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>'),
  globe: svg(
    24,
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.6 6 3.6 9S15 18 12 21c-3-3-3.6-6-3.6-9S9 6 12 3z"/>',
  ),
};
