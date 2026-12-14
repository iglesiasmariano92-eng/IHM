import { useEffect, useState } from 'react';

export type Tab = 'home' | 'plan' | 'scan' | 'recipes' | 'history';
const tabs: Tab[] = ['home', 'plan', 'scan', 'recipes', 'history'];

export interface Route {
  tab: Tab;
  params: URLSearchParams;
}

function parse(): Route {
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const tab = (tabs as string[]).includes(path) ? (path as Tab) : 'home';
  return { tab, params: new URLSearchParams(query) };
}

export function navigate(tab: Tab, params?: Record<string, string>): void {
  const q = params ? `?${new URLSearchParams(params)}` : '';
  location.hash = `/${tab}${q}`;
}

export function useRoute(): Route {
  const [r, setR] = useState(parse);
  useEffect(() => {
    const on = () => {
      setR(parse());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r;
}
