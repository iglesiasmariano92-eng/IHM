import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Patient } from '../data/types';
import { demoPatients } from '../data/demo';
import { detectLang, dictionaries, fmt, locales, type Dict, type Lang } from '../i18n';

export type ThemePref = 'system' | 'light' | 'dark';

interface AppState {
  patients: Patient[];
  patient: Patient;
  setPatientId: (id: string) => void;
  theme: ThemePref;
  setTheme: (t: ThemePref) => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Dict;
  locale: string;
  f: typeof fmt;
}

const Ctx = createContext<AppState | null>(null);

function usePersisted<T>(key: string, initial: () => T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(`glucly.${key}`);
      return raw ? (JSON.parse(raw) as T) : initial();
    } catch {
      return initial();
    }
  });
  const set = (nv: T) => {
    setV(nv);
    localStorage.setItem(`glucly.${key}`, JSON.stringify(nv));
  };
  return [v, set];
}

export function AppProvider({ children }: { children: ReactNode }) {
  const patients = demoPatients;
  const [patientId, setPatientId] = usePersisted('patient', () => patients[0].id);
  const [theme, setTheme] = usePersisted<ThemePref>('theme', () => 'system');
  const [lang, setLang] = usePersisted<Lang>('lang', detectLang);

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

  const value = useMemo<AppState>(
    () => ({
      patients, patient, setPatientId, theme, setTheme, lang, setLang,
      t: dictionaries[lang], locale: locales[lang], f: fmt
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [patient, theme, lang]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp fuera de AppProvider');
  return v;
}
