import { BackHeader } from '../components/BackHeader';
import { AccountPanel } from '../components/AccountPanel';
import { useApp } from '../state/AppContext';

export function Account() {
  const { t, locale } = useApp();
  return (
    <>
      <BackHeader title={t.account.title} />
      <main className="screen" style={{ marginTop: 14 }}>
        <AccountPanel t={t} locale={locale} />
      </main>
    </>
  );
}
