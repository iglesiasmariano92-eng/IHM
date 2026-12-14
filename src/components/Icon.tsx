import type { SVGProps } from 'react';

const paths: Record<string, string[]> = {
  home: ['M3 11l9-7 9 7v9H3z'],
  plan: ['M3 5h18v16H3z', 'M3 10h18M8 3v4M16 3v4'],
  scan: ['M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3', 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'],
  recipes: ['M5 3v8a3 3 0 0 0 6 0V3M8 3v18M17 3c-2 2-2 7 0 9v9'],
  history: ['M4 20V10M10 20V4M16 20v-7M22 20H2'],
  bell: ['M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9', 'M10 21h4'],
  food: ['M4 11h16a8 8 0 0 1-16 0z', 'M9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4'],
  move: ['M13 4a2 2 0 1 1 0 .01', 'M9 21l3-7 3 3v4M7 11l4-3 4 3 3 1'],
  camera: ['M4 7h4l2-3h4l2 3h4v13H4z', 'M15 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0'],
  image: ['M3 4h18v16H3z', 'M3 16l5-5 5 5 3-3 5 5', 'M16 8.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0'],
  barcode: ['M4 5v14M7 5v14M11 5v14M14 5v14M17 5v14M20 5v14'],
  close: ['M6 6l12 12M18 6L6 18']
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
