import { useApp } from '../state/AppContext';
import type { Tab } from '../state/router';
import { Icon } from './Icon';

export function TabBar({ current }: { current: Tab | null }) {
  const { t } = useApp();
  const tab = (id: Tab) => (
    <a href={`#/${id}`} className="tab" aria-current={current === id ? 'page' : undefined}>
      <Icon name={id} />
      {t.tabs[id]}
    </a>
  );
  return (
    <nav className="tabbar" aria-label="Glucly">
      <div className="tabbar-inner">
        {tab('home')}
        {tab('plan')}
        <a href="#/scan" className="tab-scan" aria-label={t.tabs.scan} aria-current={current === 'scan' ? 'page' : undefined}>
          <Icon name="scan" size={24} />
        </a>
        {tab('recipes')}
        {tab('history')}
      </div>
    </nav>
  );
}
