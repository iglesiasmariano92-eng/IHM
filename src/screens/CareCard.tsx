import { useApp } from '../state/AppContext';
import { isSelfManaged } from '../data/store';
import { fmtThreshold, unitLabel } from '../lib/units';
import { BackHeader } from '../components/BackHeader';
import { Icon } from '../components/Icon';

/**
 * Ficha para quien cuide al paciente (escuela, colonia, abuelos, amigos): foto, qué hacer si
 * está baja con el plan de su médica, glucagón y contactos. Se imprime o se comparte como texto.
 */
export function CareCard() {
  const { t, f, patient: p, unit, locale } = useApp();
  const c = t.card;
  const self = isSelfManaged(p);
  const low = fmtThreshold(p.targets.low, unit, locale);
  const u = unitLabel(unit);
  const g = p.therapy === 'aid' && p.hypoPlan.aidFastCarbsG ? p.hypoPlan.aidFastCarbsG : p.hypoPlan.fastCarbsG;
  const foods = p.hypoPlan.foods || '–';
  const contacts = (p.contacts ?? []).filter((x) => x.name || x.phone);
  const ready = g > 0 && (contacts.length > 0 || !!p.diabetesTeamPhone);

  const lines = [
    `${p.name} · ${f(c.age, { n: p.age })}`,
    self ? c.hasSelf : f(c.has, { name: p.name }),
    '',
    f(self ? c.lowTitleSelf : c.lowTitle, { v: low, u }),
    self ? c.signsSelf : c.signs,
    `1. ${f(self ? c.step1Self : c.step1, { g, foods })}`,
    `2. ${c.step2}`,
    `3. ${c.step3}`,
    '',
    c.severeTitle,
    `• ${c.severe1}`,
    `• ${f(c.severe2, { kind: t.hypo.glucagonKinds[p.glucagon.kind], dose: p.glucagon.dose, where: p.glucagon.locations || '–' })}`,
    `• ${f(c.severe3, { n: p.emergencyNumber })}`,
    '',
    c.highTitle,
    c.high,
    '',
    c.contacts,
    ...contacts.map((x) => `${x.relation ? `${x.relation}: ` : ''}${x.name} ${x.phone}`.trim()),
    ...(p.diabetesTeamPhone ? [`${c.team}: ${p.diabetesTeamPhone}`] : [])
  ];

  const share = async () => {
    const text = lines.join('\n');
    if (navigator.share) {
      try {
        await navigator.share({ title: c.title, text });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
      }
    }
    await navigator.clipboard?.writeText(text);
  };

  return (
    <>
      <div className="no-print"><BackHeader title={c.title} subtitle={c.intro} /></div>
      <main className="screen" style={{ marginTop: 14 }}>
        {!ready && <div className="notice no-print">{c.noPlan} <a href="#/profile">{t.profile.edit}</a></div>}
        <article className="care-card">
          <header>
            {p.photo ? <img src={p.photo} alt="" /> : <div className="care-avatar" aria-hidden>{p.name[0]}</div>}
            <div>
              <h2>{p.name}</h2>
              <div className="muted">{f(c.age, { n: p.age })}</div>
              <p><b>{self ? c.hasSelf : f(c.has, { name: p.name })}</b></p>
            </div>
          </header>

          <section className="care-low">
            <h3>{f(self ? c.lowTitleSelf : c.lowTitle, { v: low, u })}</h3>
            <p>{self ? c.signsSelf : c.signs}</p>
            <ol>
              <li><b>{f(self ? c.step1Self : c.step1, { g, foods })}</b></li>
              <li>{c.step2}</li>
              <li>{c.step3}</li>
            </ol>
          </section>

          <section className="care-severe">
            <h3>{c.severeTitle}</h3>
            <ul>
              <li>{c.severe1}</li>
              <li>{f(c.severe2, { kind: t.hypo.glucagonKinds[p.glucagon.kind], dose: p.glucagon.dose, where: p.glucagon.locations || '–' })}</li>
              <li><b>{f(c.severe3, { n: p.emergencyNumber })}</b></li>
            </ul>
          </section>

          <section>
            <h3>{c.highTitle}</h3>
            <p>{c.high}</p>
          </section>

          <section>
            <h3>{c.contacts}</h3>
            <ul className="care-contacts">
              {contacts.map((x) => (
                <li key={x.id}><span>{x.relation ? `${x.relation}: ` : ''}{x.name}</span><a href={`tel:${x.phone.replace(/[^\d+]/g, '')}`}>{x.phone}</a></li>
              ))}
              {p.diabetesTeamPhone && <li><span>{c.team}</span><a href={`tel:${p.diabetesTeamPhone.replace(/[^\d+]/g, '')}`}>{p.diabetesTeamPhone}</a></li>}
            </ul>
          </section>
          <p className="fine">{c.legal}</p>
        </article>

        <div className="btn-row no-print">
          <button className="btn secondary" onClick={share}><Icon name="school" size={18} style={{ marginRight: 6 }} />{c.share}</button>
          <button className="btn primary" onClick={() => window.print()}>{c.print}</button>
        </div>
      </main>
    </>
  );
}
