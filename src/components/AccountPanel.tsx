import { useEffect, useState } from 'react';
import { fmt, type Dict } from '../i18n';
import {
  createFamily, createInvite, joinFamily, leaveFamily, listMembers, removeMember, sendCode, signOut, syncNow, useSync,
  verifyCode, type Member
} from '../sync/sync';

const APP_URL = 'https://iglesiasmariano92-eng.github.io/IHM/';

function errText(t: Dict, e: unknown): string {
  const m = String((e as Error)?.message ?? e).toLowerCase();
  if (m.includes('expired') || m.includes('invalid') || m.includes('token')) return t.account.errors.code;
  if (m.includes('rate') || m.includes('seconds')) return t.account.errors.rate;
  if (m.includes('email')) return t.account.errors.email;
  return t.account.errors.generic;
}

/**
 * Cuenta (código por email, sin contraseña) y familia compartida.
 * joinOnly: desde la bienvenida, cuando el teléfono todavía no tiene datos.
 */
export function AccountPanel({ t, locale, joinOnly = false }: { t: Dict; locale: string; joinOnly?: boolean }) {
  const a = t.account;
  const s = useSync();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [famName, setFamName] = useState('');
  const [myName, setMyName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [invite, setInvite] = useState<string | null>(null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setErr(null);
    try {
      await fn();
    } catch (e) {
      setErr(errText(t, e));
    } finally {
      setBusy(false);
    }
  };

  const refreshMembers = () => listMembers().then(setMembers).catch(() => undefined);
  useEffect(() => { if (s.link) void refreshMembers(); }, [s.link?.familyId]); // eslint-disable-line react-hooks/exhaustive-deps

  const errorP = err && <p className="form-error" role="alert">{err}</p>;

  // 1) Entrar con email
  if (!s.email) {
    return (
      <form className={joinOnly ? 'form' : 'card form'} onSubmit={(e) => {
        e.preventDefault();
        if (!sent) void run(async () => { await sendCode(email); setSent(true); });
        else void run(() => verifyCode(email, code));
      }}>
        {!joinOnly && <p className="muted" style={{ margin: 0, lineHeight: 1.5 }}>{a.intro}</p>}
        <label className="field">
          <span>{a.email}</span>
          <input type="email" autoComplete="email" inputMode="email" value={email} disabled={sent} required onChange={(e) => setEmail(e.target.value)} />
        </label>
        {sent && (
          <>
            <p className="muted" style={{ margin: 0 }}>{fmt(a.codeSent, { email })}</p>
            <label className="field">
              <span>{a.code}</span>
              <input inputMode="numeric" autoComplete="one-time-code" className="big" value={code} required onChange={(e) => setCode(e.target.value)} />
            </label>
          </>
        )}
        {errorP}
        <button className="btn primary" type="submit" disabled={busy}>{sent ? a.verify : a.sendCode}</button>
        {sent && <button type="button" className="link-btn" onClick={() => { setSent(false); setCode(''); setErr(null); }}>{a.otherEmail}</button>}
        <p className="fine" style={{ textAlign: 'left', margin: 0 }}>{a.privacy}</p>
      </form>
    );
  }

  const signedIn = (
    <div className="section-head">
      <span className="muted">{fmt(a.signedIn, { email: s.email })}</span>
      <button className="link-btn" onClick={() => void run(signOut)}>{a.signOut}</button>
    </div>
  );

  // 2) Crear o unirse
  if (!s.link) {
    return (
      <>
        {signedIn}
        {!joinOnly && (
          <form className="card form" onSubmit={(e) => { e.preventDefault(); void run(() => createFamily(famName.trim(), myName.trim())); }}>
            <div className="card-title" style={{ margin: 0 }}>{a.createTitle}</div>
            <p className="muted" style={{ margin: 0 }}>{a.createBody}</p>
            <label className="field"><span>{a.familyName}</span><input value={famName} required placeholder={a.familyNamePh} onChange={(e) => setFamName(e.target.value)} /></label>
            <label className="field"><span>{a.yourName}</span><input value={myName} required placeholder={a.yourNamePh} onChange={(e) => setMyName(e.target.value)} /></label>
            <button className="btn primary" type="submit" disabled={busy}>{a.create}</button>
          </form>
        )}
        <form className="card form" onSubmit={(e) => {
          e.preventDefault();
          if (!joinOnly && !window.confirm(a.joinConfirm)) return;
          void run(() => joinFamily(joinCode, myName.trim()));
        }}>
          <div className="card-title" style={{ margin: 0 }}>{a.joinTitle}</div>
          <p className="muted" style={{ margin: 0 }}>{a.joinBody}</p>
          <label className="field"><span>{a.joinCode}</span><input value={joinCode} required autoCapitalize="characters" autoComplete="off" className="big" placeholder="ABCD2345" onChange={(e) => setJoinCode(e.target.value)} /></label>
          <label className="field"><span>{a.yourName}</span><input value={myName} required placeholder={a.yourNamePh} onChange={(e) => setMyName(e.target.value)} /></label>
          <button className="btn primary" type="submit" disabled={busy}>{a.join}</button>
        </form>
        {errorP}
      </>
    );
  }

  // 3) En una familia
  const link = s.link;
  const statusText =
    s.status === 'syncing' ? a.syncing
      : s.status === 'offline' ? a.offline
        : s.status === 'error' ? fmt(a.error, { msg: s.error ?? '' })
          : s.lastSync ? fmt(a.synced, { time: new Date(s.lastSync).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }) }) : '';
  const canInvite = link.role !== 'viewer';
  const isOwner = link.role === 'owner';
  const shareInvite = async (c: string) => {
    const text = fmt(a.inviteText, { family: link.familyName, url: APP_URL, code: c });
    if (navigator.share) {
      try { await navigator.share({ text }); return; } catch { /* cancelado */ }
    }
    await navigator.clipboard?.writeText(text).catch(() => undefined);
  };

  return (
    <>
      {signedIn}
      {link.role === 'viewer' && <section className="callout info">{a.readOnly}</section>}
      <section className="card">
        <div className="section-head">
          <h2 className="card-title" style={{ margin: 0 }}>{a.family}: {link.familyName}</h2>
        </div>
        <div className="list">
          {members.map((m) => (
            <div className="row" key={m.user_id}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{m.display_name || m.email}{m.user_id === s.userId ? ` (${a.you})` : ''}</div>
                <div className="muted" style={{ fontSize: 13 }}>{a.roles[m.role]}{m.email ? ` · ${m.email}` : ''}</div>
              </div>
              {isOwner && m.user_id !== s.userId && (
                <button className="link-btn" onClick={() => {
                  if (window.confirm(fmt(a.removeConfirm, { name: m.display_name || m.email || '' }))) void run(async () => { await removeMember(m.user_id); await refreshMembers(); });
                }}>{a.remove}</button>
              )}
            </div>
          ))}
        </div>
      </section>

      {canInvite && (
        <section className="card form">
          <div className="card-title" style={{ margin: 0 }}>{a.inviteTitle}</div>
          <div className="field-row">
            <button className="btn secondary" disabled={busy} onClick={() => void run(async () => setInvite(await createInvite('caregiver')))}>{a.inviteCaregiver}</button>
            <button className="btn secondary" disabled={busy} onClick={() => void run(async () => setInvite(await createInvite('viewer')))}>{a.inviteViewer}</button>
          </div>
          {invite && (
            <>
              <div className="invite-code">{fmt(a.inviteCode, { code: invite })}</div>
              <button className="btn primary" onClick={() => void shareInvite(invite)}>{a.inviteShare}</button>
            </>
          )}
          <p className="fine" style={{ textAlign: 'left', margin: 0 }}>{a.inviteHint}</p>
        </section>
      )}

      <section className="card form">
        <div className="card-title" style={{ margin: 0 }}>{a.status}</div>
        <p className="muted" style={{ margin: 0 }}>{statusText}{s.pending > 0 && link.role !== 'viewer' ? ` · ${fmt(a.pending, { n: s.pending })}` : ''}</p>
        <button className="btn secondary" disabled={s.status === 'syncing'} onClick={() => void syncNow()}>{a.syncNow}</button>
        <button className="link-btn" onClick={() => { if (window.confirm(a.leaveConfirm)) void run(leaveFamily); }}>{a.leave}</button>
      </section>
      {errorP}
      <p className="fine">{a.privacy}</p>
    </>
  );
}
