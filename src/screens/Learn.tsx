import { useApp } from '../state/AppContext';
import { modules, sources, type Block, type Module } from '../content/learn';
import { isSelfManaged } from '../data/store';
import { BackHeader } from '../components/BackHeader';
import { Disclaimer } from '../components/Disclaimer';
import { Icon } from '../components/Icon';

function Render({ b }: { b: Block }) {
  switch (b.type) {
    case 'h': return <h2 className="section-title">{b.text}</h2>;
    case 'p': return <p className="body">{b.text}</p>;
    case 'list': return <ul className="body-list">{b.items.map((x) => <li key={x}>{x}</li>)}</ul>;
    case 'steps': return <ol className="steps">{b.items.map((x) => <li key={x}>{x}</li>)}</ol>;
    case 'callout':
      return (
        <div className={`callout ${b.tone}`}>
          {b.title && <div className="callout-t">{b.title}</div>}
          <div>{b.text}</div>
        </div>
      );
    case 'table':
      return (
        <div className="table-wrap">
          <table>
            <thead><tr>{b.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}</tr>)}</tbody>
          </table>
        </div>
      );
  }
}

/** Aprender: módulos educativos (ISPAD). #/learn y #/learn/<id>. */
export function Learn({ id }: { id?: string }) {
  const { t, lang, patient } = useApp();
  const self = isSelfManaged(patient);
  const teen = modules.filter((m) => m.teen);
  const basics = modules.filter((m) => !m.teen);
  const groups: [string, Module[]][] = self ? [[t.learn.forYou, teen], [t.learn.basics, basics]] : [[t.learn.basics, basics], [t.learn.teens, teen]];
  const mod = modules.find((m) => m.id === id);
  const notice = lang !== 'es' && <div className="callout info">{t.learn.onlySpanish}</div>;

  if (mod) {
    return (
      <>
        <BackHeader title={mod.title} href="#/learn" backLabel={t.learn.back} />
        <main className="screen article" style={{ marginTop: 12 }} lang="es">
          {notice}
          {mod.blocks.map((b, i) => <Render key={i} b={b} />)}
          <Disclaimer />
        </main>
      </>
    );
  }

  return (
    <>
      <BackHeader title={t.learn.title} subtitle={self ? t.learn.subtitleSelf : t.learn.subtitle} />
      <main className="screen" style={{ marginTop: 14 }}>
        {notice}
        {groups.map(([title, list]) => (
          <section key={title} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 className="section-title">{title}</h2>
        <ul className="module-list" lang="es">
              {list.map((m) => (
                <li key={m.id}>
                  <a href={`#/learn/${m.id}`} className="card row module">
                    <span className={`badge-icon ${m.icon === 'alert' || m.icon === 'food' || m.icon === 'drop' ? 'food' : 'move'}`}><Icon name={m.icon} size={20} /></span>
                    <span className="grow">
                      <span className="t" style={{ display: 'block' }}>{m.title}</span>
                      <span className="s" style={{ display: 'block' }}>{m.summary}</span>
                    </span>
                    <Icon name="chevron" size={18} />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <h2 className="section-title">{t.learn.sources}</h2>
        <ul className="body-list sources">
          {sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
        </ul>
        <p className="fine">{t.learn.review}</p>
        <Disclaimer />
      </main>
    </>
  );
}
