import type { ReactNode } from 'react';
import { useApp } from '../state/AppContext';
import { Icon } from './Icon';

/** Encabezado para pantallas que no son pestañas (Si está baja, Enfermo, Aprender). */
export function BackHeader({ title, subtitle, href = '#/home', backLabel }: { title: string; subtitle?: ReactNode; href?: string; backLabel?: string }) {
  const { t } = useApp();
  return (
    <header className="page-title">
      <a href={href} className="back"><Icon name="back" size={18} />{backLabel ?? t.common.back}</a>
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </header>
  );
}
