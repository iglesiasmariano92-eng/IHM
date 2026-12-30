import { useEffect, useState } from 'react';

export type Tab = 'home' | 'plan' | 'scan' | 'recipes' | 'history';
export type Page = Tab | 'hypo' | 'sick' | 'learn' | 'profile' | 'card' | 'account';
const pages: Page[] = ['home', 'plan', 'scan', 'recipes', 'history', 'hypo', 'sick', 'learn', 'profile', 'card', 'account'];

export interface Route {
  page: Page;
  /** Pestaña resaltada en la tabbar (las pantallas de ayuda no tienen). */
  tab: Tab | null;
  /** Segmentos extra: #/learn/hypo → ['hypo']. */
  rest: string[];
  params: URLSearchParams;
}

function parse(): Route {
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [head, ...rest] = path.split('/');
  const page = (pages as string[]).includes(head) ? (head as Page) : 'home';
  const tab = (['home', 'plan', 'scan', 'recipes', 'history'] as string[]).includes(page) ? (page as Tab) : null;
  return { page, tab, rest, params: new URLSearchParams(query) };
}

export function navigate(path: string, params?: Record<string, string>): void {
  const q = params ? `?${new URLSearchParams(params)}` : '';
  location.hash = `/${path}${q}`;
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
