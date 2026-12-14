import type { SVGProps } from 'react';

const paths: Record<string, string[]> = {
  home: ['M3 11l9-7 9 7v9H3z'],
  plan: ['M3 5h18v16H3z', 'M3 10h18M8 3v4M16 3v4'],
  scan: ['M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3', 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'],
  recipes: ['M5 3v8a3 3 0 0 0 6 0V3M8 3v18M17 3c-2 2-2 7 0 9v9'],
  history: ['M4 20V10M10 20V4M16 20v-7M22 20H2'],
  chart: ['M4 20V10M10 20V4M16 20v-7M22 20H2'],
  bell: ['M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9', 'M10 21h4'],
  food: ['M4 11h16a8 8 0 0 1-16 0z', 'M9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4'],
  move: ['M13 4a2 2 0 1 1 0 .01', 'M9 21l3-7 3 3v4M7 11l4-3 4 3 3 1'],
  camera: ['M4 7h4l2-3h4l2 3h4v13H4z', 'M15 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0'],
  image: ['M3 4h18v16H3z', 'M3 16l5-5 5 5 3-3 5 5', 'M16 8.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0'],
  barcode: ['M4 5v14M7 5v14M11 5v14M14 5v14M17 5v14M20 5v14'],
  close: ['M6 6l12 12M18 6L6 18'],
  info: ['M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20z', 'M12 11v6M12 7.5v.01'],
  alert: ['M12 3l10 18H2z', 'M12 10v5M12 18v.01'],
  drop: ['M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z'],
  school: ['M2 9l10-5 10 5-10 5z', 'M6 11v5c3 2 9 2 12 0v-5'],
  book: ['M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z', 'M20 4h-5a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h6z'],
  phone: ['M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2'],
  timer: ['M12 22a8 8 0 1 1 0-16 8 8 0 0 1 0 16z', 'M12 10v4l2 2M10 2h4'],
  check: ['M5 12l5 5 9-11'],
  chevron: ['M9 6l6 6-6 6'],
  back: ['M15 6l-6 6 6 6'],
  candy: ['M8 8a5.7 5.7 0 0 1 8 8 5.7 5.7 0 0 1-8-8z', 'M8 8L4 4M4 4v4M4 4h4M16 16l4 4M20 20v-4M20 20h-4']
};

export function Icon({ name, size = 22, ...rest }: { name: keyof typeof paths | string; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      {(paths[name] ?? []).map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

const trendRotation: Record<string, number> = {
  risingFast: -90, rising: -45, steady: 0, falling: 45, fallingFast: 90
};

/** Flecha de tendencia (como las de los sensores): rota según la pendiente. */
export function TrendArrow({ trend, label, color }: { trend: string; label: string; color: string }) {
  if (!(trend in trendRotation)) return null;
  return (
    <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.5}
      strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={label}
      style={{ transform: `rotate(${trendRotation[trend]}deg)` }}>
      <path d="M4 12h15M14 7l5 5-5 5" />
    </svg>
  );
}
