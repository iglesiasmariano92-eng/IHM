import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { HypoCause, HypoEvent, KetoneReading, Patient } from '../data/types';
import { useStore } from '../data/store';
import { detectLang, dictionaries, fmt, locales, type Dict, type Lang } from '../i18n';
import type { Unit } from '../lib/units';
import { setDemoScenario, type DemoScenario } from '../sources/DemoSource';

export type ThemePref = 'system' | 'light' | 'dark';

interface AppState {
  patients: Patient[];
  patient: Patient;
  setPatientId: (id: string) => void;
  theme: ThemePref;
  setTheme: (t: ThemePref) => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  unit: Unit;
  setUnit: (u: Unit) => void;
  scenario: DemoScenario;
  setScenario: (s: DemoScenario) => void;
  t: Dict;
  locale: string;
  f: typeof fmt;
  /** Cetonas en sangre del paciente activo. */
  ketones: KetoneReading[];
  addKetone: (mmol: number) => void;
  /** Episodio de baja abierto del paciente activo (si hay). */
  hypo: HypoEvent | null;
  hypoLog: HypoEvent[];
  treatHypo: (mgdl: number) => void;
  resolveHypo: (cause?: HypoCause) => void;
}

const Ctx = createContext<AppState | null>(null);

function usePersisted<T>(key: string, initial: () => T): [T, (v: T | ((p: T) => T)) => void] {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(`glucly.${key}`);
      return raw ? (JSON.parse(raw) as T) : initial();
    } catch {
      return initial();
    }
  });
  const set = (nv: T | ((p: T) => T)) => {
    setV((prev) => {
      const val = typeof nv === 'function' ? (nv as (p: T) => T)(prev) : nv;
      localStorage.setItem(`glucly.${key}`, JSON.stringify(val));
      return val;
    });
  };
  return [v, set];
}

/** Unidad inicial: mmol/L si el idioma es danés (Europa del norte), mg/dL en el resto. Se cambia en Ajustes. */
const defaultUnit = (): Unit => (detectLang() === 'da' ? 'mmol' : 'mgdl');

export function AppProvider({ children }: { children: ReactNode }) {
  const { patients } = useStore();
  const [patientId, setPatientId] = usePersisted('patient', () => patients[0].id);
  const [theme, setTheme] = usePersisted<ThemePref>('theme', () => 'system');
  const [lang, setLang] = usePersisted<Lang>('lang', detectLang);
  const [unit, setUnit] = usePersisted<Unit>('unit', defaultUnit);
  const [scenario, setScenarioState] = usePersisted<DemoScenario>('demoScenario', () => 'normal');
  const [allKetones, setKetones] = usePersisted<Record<string, KetoneReading[]>>('ketones', () => ({}));
  const [allHypos, setHypos] = usePersisted<HypoEvent[]>('hypos', () => []);

  setDemoScenario(scenario);
  const patient = patients.find((p) => p.id === patientId) ?? patients[0];

  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches);
      root.dataset.theme = dark ? 'dark' : 'light';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0B1513' : '#10201C');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const ketones = allKetones[patient.id] ?? [];
  const hypoLog = allHypos.filter((h) => h.patientId === patient.id);
  const hypo = hypoLog.find((h) => !h.resolvedAt) ?? null;

  const value: AppState = {
    patients, patient, setPatientId, theme, setTheme, lang, setLang, unit, setUnit,
    scenario,
    setScenario: (s) => { setDemoScenario(s); setScenarioState(s); },
    t: dictionaries[lang], locale: locales[lang], f: fmt,
    ketones,
    addKetone: (mmol) =>
      setKetones((all) => ({ ...all, [patient.id]: [...(all[patient.id] ?? []), { time: Date.now(), mmol }] })),
    hypo,
    hypoLog,
    treatHypo: (mgdl) =>
      setHypos((all) => {
        const open = all.find((h) => h.patientId === patient.id && !h.resolvedAt);
        if (open) return all.map((h) => (h === open ? { ...h, treatments: [...h.treatments, Date.now()] } : h));
        const now = Date.now();
        return [...all, { id: `h${now}`, patientId: patient.id, start: now, mgdl, treatments: [now] }];
      }),
    resolveHypo: (cause) =>
      setHypos((all) => all.map((h) => (h.patientId === patient.id && !h.resolvedAt ? { ...h, resolvedAt: Date.now(), cause } : h)))
  };

  const memo = useMemo(() => value, [patients, value.patient, theme, lang, unit, scenario, allKetones, allHypos]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Ctx.Provider value={memo}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp fuera de AppProvider');
  return v;
}
