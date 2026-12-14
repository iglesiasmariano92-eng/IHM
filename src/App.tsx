import { useRoute } from './state/router';
import { TabBar } from './components/TabBar';
import { Home } from './screens/Home';
import { Plan } from './screens/Plan';
import { Scan } from './screens/Scan';
import { Recipes } from './screens/Recipes';
import { History } from './screens/History';

export function App() {
  const { tab, params } = useRoute();
  return (
    <div className="app">
      {tab === 'home' && <Home />}
      {tab === 'plan' && <Plan key={params.toString()} initialDay={Number(params.get('day') ?? 0)} />}
      {tab === 'scan' && <Scan />}
      {tab === 'recipes' && <Recipes />}
      {tab === 'history' && <History />}
      <TabBar current={tab} />
    </div>
  );
}
