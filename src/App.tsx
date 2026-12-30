import { useRoute } from './state/router';
import { TabBar } from './components/TabBar';
import { Home } from './screens/Home';
import { Plan } from './screens/Plan';
import { Scan } from './screens/Scan';
import { Recipes } from './screens/Recipes';
import { History } from './screens/History';
import { Hypo } from './screens/Hypo';
import { Sick } from './screens/Sick';
import { Learn } from './screens/Learn';
import { Profile } from './screens/Profile';
import { CareCard } from './screens/CareCard';
import { Account } from './screens/Account';
import { useApp } from './state/AppContext';

export function App() {
  const { page, tab, rest, params } = useRoute();
  const { patient } = useApp();
  return (
    <div className="app">
      {page === 'home' && <Home />}
      {page === 'plan' && <Plan key={params.toString()} initialDay={Number(params.get('day') ?? 0)} />}
      {page === 'scan' && <Scan />}
      {page === 'recipes' && <Recipes />}
      {page === 'history' && <History />}
      {page === 'hypo' && <Hypo />}
      {page === 'sick' && <Sick />}
      {page === 'learn' && <Learn id={rest[0]} />}
      {page === 'card' && <CareCard />}
      {page === 'account' && <Account />}
      {page === 'profile' && <Profile key={`${rest[0] ?? ''}${patient.id}`} isNew={rest[0] === 'new'} />}
      <TabBar current={tab} />
    </div>
  );
}
