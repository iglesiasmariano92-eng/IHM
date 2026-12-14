import type { Dict } from './es';

export const da: Dict = {
  appName: 'glucly',
  tabs: { home: 'Hjem', plan: 'Plan', scan: 'Scan mad', recipes: 'Opskrifter', history: 'Historik' },
  status: { inRange: 'I mål', high: 'Høj', low: 'Lav' },
  trend: {
    risingFast: 'stiger hurtigt', rising: 'stiger', steady: 'stabil',
    falling: 'falder', fallingFast: 'falder hurtigt', unknown: 'ingen tendens'
  },
  home: {
    minutesAgo: 'For {n} min siden',
    todayCurve: 'Dagens glukosekurve',
    tir: 'Tid i mål i dag',
    avg: 'Gennemsnit mg/dL',
    lows: 'Lave i dag',
    lowsNear: 'Lav omkring {v}',
    noLows: 'Ingen lave i dag',
    next: 'Næste i dag',
    nothingNext: 'Der er ikke mere på dagens program.',
    inH: 'om {n} t',
    inMin: 'om {n} min',
    planTomorrow: 'Planlæg i morgen',
    noData: 'Ingen målinger endnu',
    sensorNote: 'Glucly-advarsler erstatter ikke sensorens alarmer.'
  },
  plan: {
    title: 'Dagens plan',
    subtitle: '{name}s måltider og aktivitet',
    carbs: 'Dagens kulhydrater',
    goal: 'Lægens mål: {g} g',
    activity: 'Aktivitet',
    activityAlert: 'Dag med {act}: vi minder dig om det 30 min før, så du kan tjekke glukosen og følge lægens anvisninger.',
    add: '+ Tilføj',
    share: 'Del med skolen',
    empty: 'Intet planlagt denne dag.',
    comingSoon: 'Kommer i næste trin.'
  },
  intensity: { low: 'Lav', medium: 'Mellem', high: 'Høj' },
  intensityLong: { low: 'lav intensitet', medium: 'mellem intensitet', high: 'høj intensitet' },
  scan: {
    title: 'Scan mad',
    body: 'Tag et billede af tallerkenen eller scan stregkoden for at anslå kulhydraterne.',
    camera: 'Brug kameraet',
    gallery: 'Vælg fra galleri',
    barcode: 'Stregkode',
    disclaimer: 'Estimater er vejledende. Tjek altid etiketten og følg lægens anvisninger.'
  },
  recipes: {
    title: 'Opskrifter',
    filters: { le15: '≤15 g', r15: '15–30 g', r30: '30–45 g', sport: 'Før sport', kids: 'Til børn' },
    slots: { breakfast: 'Morgenmad', snack: 'Mellemmåltid', lunch: 'Frokost', afternoon: 'Eftermiddag', dinner: 'Aftensmad' },
    ifLow: 'Hvis den er lav',
    ifLowBody: 'Her vises det, familien har lagt ind efter lægens plan. Glucly foreslår ingen værdier.',
    perServing: 'g kulhydrat pr. portion'
  },
  history: {
    title: 'Historik og mønstre',
    tir: 'Tid i mål',
    avg: 'Gennemsnit',
    lows: 'Lave',
    days: '{n} dage',
    agp: 'Gennemsnitlig døgnprofil',
    comingSoon: 'Mønstre, logbog og PDF til lægen kommer i trin 4.'
  },
  common: { gHC: 'g KH', min: 'min', demo: 'Demodata', soon: 'Kommer snart', close: 'Luk' },
  settings: {
    title: 'Profil og indstillinger',
    patients: 'Patienter',
    age: '{n} år',
    range: 'Mål {lo}–{hi} mg/dL',
    theme: 'Tema',
    themes: { system: 'System', light: 'Lys', dark: 'Mørk' },
    language: 'Sprog',
    legal: 'Glucly beregner eller foreslår ikke insulindoser. Mål og grænser indtastes af familien efter lægens anvisninger.'
  },
  alerts: 'Advarsler'
};
