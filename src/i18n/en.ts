import type { Dict } from './es';

export const en: Dict = {
  appName: 'glucly',
  tabs: { home: 'Home', plan: 'Plan', scan: 'Scan food', recipes: 'Recipes', history: 'History' },
  status: { inRange: 'In range', high: 'High', low: 'Low' },
  trend: {
    risingFast: 'rising fast', rising: 'rising', steady: 'steady',
    falling: 'falling', fallingFast: 'falling fast', unknown: 'no trend'
  },
  home: {
    minutesAgo: '{n} min ago',
    todayCurve: "Today's glucose curve",
    tir: 'Time in range today',
    avg: 'Average mg/dL',
    lows: 'Lows today',
    lowsNear: 'Low near {v}',
    noLows: 'No lows today',
    next: 'Coming up today',
    nothingNext: 'Nothing else on today’s schedule.',
    inH: 'in {n} h',
    inMin: 'in {n} min',
    planTomorrow: 'Plan tomorrow',
    noData: 'No readings yet',
    sensorNote: 'Glucly alerts do not replace your sensor’s alarms.'
  },
  plan: {
    title: 'Day plan',
    subtitle: "{name}'s meals and activity",
    carbs: 'Carbs for the day',
    goal: "Doctor's goal: {g} g",
    activity: 'Activity',
    activityAlert: 'Day with {act}: we’ll remind you 30 min before to check glucose and follow the doctor’s instructions.',
    add: '+ Add',
    share: 'Share with school',
    empty: 'Nothing planned for this day.',
    comingSoon: 'Available in the next step.'
  },
  intensity: { low: 'Low', medium: 'Medium', high: 'High' },
  intensityLong: { low: 'low intensity', medium: 'medium intensity', high: 'high intensity' },
  scan: {
    title: 'Scan food',
    body: 'Take a photo of the plate or scan the barcode to estimate carbs.',
    camera: 'Use camera',
    gallery: 'Choose from gallery',
    barcode: 'Barcode',
    disclaimer: 'Estimates are approximate. Always check the label and follow the doctor’s instructions.'
  },
  recipes: {
    title: 'Recipes',
    filters: { le15: '≤15 g', r15: '15–30 g', r30: '30–45 g', sport: 'Before sports', kids: 'For kids' },
    slots: { breakfast: 'Breakfast', snack: 'Snack', lunch: 'Lunch', afternoon: 'Afternoon snack', dinner: 'Dinner' },
    ifLow: 'If low',
    ifLowBody: 'This shows what the family adds following the doctor’s plan. Glucly does not suggest values.',
    perServing: 'g carbs per serving'
  },
  history: {
    title: 'History & patterns',
    tir: 'Time in range',
    avg: 'Average',
    lows: 'Lows',
    days: '{n} days',
    agp: 'Average daily profile',
    comingSoon: 'Patterns, logbook and a PDF for the doctor arrive in step 4.'
  },
  common: { gHC: 'g carbs', min: 'min', demo: 'Demo data', soon: 'Coming soon', close: 'Close' },
  settings: {
    title: 'Profile & settings',
    patients: 'Patients',
    age: '{n} years',
    range: 'Range {lo}–{hi} mg/dL',
    theme: 'Theme',
    themes: { system: 'System', light: 'Light', dark: 'Dark' },
    language: 'Language',
    legal: 'Glucly does not calculate or suggest insulin doses. Ranges and goals are entered by the family as instructed by their doctor.'
  },
  alerts: 'Alerts'
};
