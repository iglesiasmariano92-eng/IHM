/**
 * Cuentas y familia compartida (Supabase).
 *
 * - Todo se sigue guardando primero en el teléfono: la app funciona sin cuenta y sin internet.
 * - Con cuenta y familia, cada cambio va a una "bandeja de salida" y se sube cuando hay conexión;
 *   lo que cambian los demás llega en vivo (Realtime) o al volver a abrir la app.
 * - Si dos personas cambian lo mismo, queda el último cambio que llegó al servidor.
 * - Los pacientes de demo nunca se suben.
 */
import { useSyncExternalStore } from 'react';
import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_KEY, SUPABASE_URL } from './config';
import { applyRemote, clearRealData, setChangeHook, setReadOnly, syncableSnapshot, type RemoteChange, type SyncKind } from '../data/store';

export type Role = 'owner' | 'caregiver' | 'viewer';
export interface Link {
  familyId: string;
  familyName: string;
  role: Role;
  /** updated_at del último cambio recibido. */
  cursor: string | null;
}
export interface Member {
  user_id: string;
  role: Role;
  display_name: string;
  email: string | null;
}
interface Pending {
  kind: SyncKind;
  id: string;
  data: unknown | null;
}

interface SyncState {
  email: string | null;
  userId: string | null;
  link: Link | null;
  pending: number;
  lastSync: number | null;
  status: 'idle' | 'syncing' | 'offline' | 'error';
  error: string | null;
}

const LINK_KEY = 'glucly.sync';
const OUTBOX_KEY = 'glucly.outbox';

const readJson = <T,>(k: string, fb: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : fb;
  } catch {
    return fb;
  }
};

let outbox: Record<string, Pending> = readJson(OUTBOX_KEY, {});
let state: SyncState = {
  email: null, userId: null, link: readJson<Link | null>(LINK_KEY, null),
  pending: Object.keys(outbox).length, lastSync: null, status: 'idle', error: null
};
let version = 0;
const listeners = new Set<() => void>();
function set(next: Partial<SyncState>) {
  state = { ...state, ...next };
  version++;
  listeners.forEach((l) => l());
}
export function useSync(): SyncState {
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => version);
  return state;
}
export const getSync = () => state;

// ---- Cliente (se carga solo si hace falta) ----

let clientP: Promise<SupabaseClient> | null = null;
export function client(): Promise<SupabaseClient> {
  clientP ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'glucly.auth' } })
  );
  return clientP;
}
const hasSession = () => !!localStorage.getItem('glucly.auth');

// ---- Bandeja de salida ----

function saveOutbox() {
  localStorage.setItem(OUTBOX_KEY, JSON.stringify(outbox));
  set({ pending: Object.keys(outbox).length });
}

function enqueue(kind: SyncKind, id: string, data: unknown | null) {
  outbox[`${kind}:${id}`] = { kind, id, data };
  saveOutbox();
  schedulePush();
}

let pushTimer: ReturnType<typeof setTimeout> | null = null;
function schedulePush(ms = 1500) {
  if (!state.link) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => void syncNow(), ms);
}

async function push(sb: SupabaseClient, link: Link) {
  const entries = Object.entries(outbox);
  for (let i = 0; i < entries.length; i += 400) {
    const chunk = entries.slice(i, i + 400);
    const { error } = await sb.from('records').upsert(
      chunk.map(([, p]) => ({ family_id: link.familyId, kind: p.kind, id: p.id, data: p.data, deleted: p.data == null })),
      { onConflict: 'family_id,kind,id' }
    );
    if (error) throw error;
    // Solo se sacan los que no cambiaron mientras se subían.
    for (const [k, p] of chunk) if (outbox[k] === p) delete outbox[k];
    saveOutbox();
  }
}

interface Row {
  kind: SyncKind;
  id: string;
  data: unknown | null;
  deleted: boolean;
  updated_at: string;
}

function toChanges(rows: Row[]): RemoteChange[] {
  // Lo que este teléfono todavía no subió gana: se va a subir en el próximo envío.
  return rows.filter((r) => !outbox[`${r.kind}:${r.id}`]).map((r) => ({ kind: r.kind, id: r.id, data: r.deleted ? null : r.data }));
}

async function pull(sb: SupabaseClient, link: Link) {
  let cursor = link.cursor;
  for (;;) {
    let q = sb.from('records').select('kind,id,data,deleted,updated_at').eq('family_id', link.familyId).order('updated_at').limit(1000);
    if (cursor) q = q.gt('updated_at', cursor);
    const { data, error } = await q;
    if (error) throw error;
    const rows = (data ?? []) as Row[];
    if (!rows.length) break;
    await applyRemote(toChanges(rows));
    cursor = rows[rows.length - 1].updated_at;
    saveLink({ ...link, cursor });
    if (rows.length < 1000) break;
  }
}

function saveLink(link: Link | null) {
  if (link) localStorage.setItem(LINK_KEY, JSON.stringify(link));
  else localStorage.removeItem(LINK_KEY);
  set({ link });
  setReadOnly(link?.role === 'viewer');
}

let running: Promise<void> | null = null;
/** Sube lo pendiente y baja lo nuevo. */
export function syncNow(): Promise<void> {
  running ??= (async () => {
    const link = state.link;
    if (!link) return;
    if (!navigator.onLine) return set({ status: 'offline' });
    set({ status: 'syncing', error: null });
    try {
      const sb = await client();
      if (link.role !== 'viewer') await push(sb, link);
      else { outbox = {}; saveOutbox(); }
      await pull(sb, state.link ?? link);
      set({ status: 'idle', lastSync: Date.now() });
    } catch (e) {
      set({ status: navigator.onLine ? 'error' : 'offline', error: (e as Error).message ?? String(e) });
    }
  })().finally(() => { running = null; });
  return running;
}

// ---- En vivo ----

let channel: RealtimeChannel | null = null;
async function subscribe() {
  const link = state.link;
  const sb = await client();
  if (channel) await sb.removeChannel(channel);
  channel = null;
  if (!link) return;
  channel = sb
    .channel(`family-${link.familyId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'records', filter: `family_id=eq.${link.familyId}` }, (payload) => {
      const r = payload.new as Row;
      if (r?.kind) void applyRemote(toChanges([r]));
    })
    .subscribe();
}

// ---- Arranque ----

export async function startSync(): Promise<void> {
  setChangeHook((kind, id, data) => { if (state.link && state.link.role !== 'viewer') enqueue(kind, id, data); });
  setReadOnly(state.link?.role === 'viewer');
  window.addEventListener('online', () => void syncNow());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void syncNow(); });
  setInterval(() => { if (document.visibilityState === 'visible') void syncNow(); }, 60_000);
  if (!hasSession()) return;
  const sb = await client();
  const { data } = await sb.auth.getSession();
  set({ email: data.session?.user.email ?? null, userId: data.session?.user.id ?? null });
  sb.auth.onAuthStateChange((_e, session) => set({ email: session?.user.email ?? null, userId: session?.user.id ?? null }));
  if (!state.link) return;
  await syncNow();
  void subscribe();
}

// ---- Cuenta ----

export async function sendCode(email: string): Promise<void> {
  const sb = await client();
  const { error } = await sb.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true } });
  if (error) throw error;
}

export async function verifyCode(email: string, code: string): Promise<void> {
  const sb = await client();
  const { data, error } = await sb.auth.verifyOtp({ email: email.trim(), token: code.replace(/\D/g, ''), type: 'email' });
  if (error) throw error;
  set({ email: data.user?.email ?? email, userId: data.user?.id ?? null });
}

export async function signOut(): Promise<void> {
  const sb = await client();
  if (channel) await sb.removeChannel(channel);
  channel = null;
  await sb.auth.signOut();
  outbox = {};
  saveOutbox();
  saveLink(null);
  set({ email: null, userId: null, lastSync: null, status: 'idle', error: null });
}

// ---- Familia ----

export async function createFamily(name: string, displayName: string): Promise<void> {
  const sb = await client();
  const { data, error } = await sb.rpc('create_family', { p_name: name, p_display_name: displayName });
  if (error) throw error;
  saveLink({ familyId: data as string, familyName: name, role: 'owner', cursor: null });
  // Se sube todo lo que ya había en este teléfono.
  for (const c of syncableSnapshot()) outbox[`${c.kind}:${c.id}`] = c;
  saveOutbox();
  await syncNow();
  void subscribe();
}

/** Unirse con un código. Los datos reales de este teléfono se reemplazan por los de la familia. */
export async function joinFamily(code: string, displayName: string): Promise<void> {
  const sb = await client();
  const { data: fid, error } = await sb.rpc('accept_invite', { p_code: code, p_display_name: displayName });
  if (error) throw error;
  const [{ data: fam }, { data: me }] = await Promise.all([
    sb.from('families').select('name').eq('id', fid).single(),
    sb.from('family_members').select('role').eq('family_id', fid).eq('user_id', state.userId ?? '').single()
  ]);
  outbox = {};
  saveOutbox();
  await clearRealData();
  saveLink({ familyId: fid as string, familyName: (fam?.name as string) ?? '', role: ((me?.role as Role) ?? 'caregiver'), cursor: null });
  await syncNow();
  void subscribe();
}

export async function createInvite(role: 'caregiver' | 'viewer'): Promise<string> {
  const link = state.link;
  if (!link) throw new Error('no family');
  const sb = await client();
  const { data, error } = await sb.rpc('create_invite', { p_family: link.familyId, p_role: role });
  if (error) throw error;
  return data as string;
}

export async function listMembers(): Promise<Member[]> {
  const link = state.link;
  if (!link) return [];
  const sb = await client();
  const { data, error } = await sb.from('family_members').select('user_id,role,display_name,email').eq('family_id', link.familyId).order('joined_at');
  if (error) throw error;
  return (data ?? []) as Member[];
}

export async function removeMember(userId: string): Promise<void> {
  const link = state.link;
  if (!link) return;
  const sb = await client();
  const { error } = await sb.from('family_members').delete().eq('family_id', link.familyId).eq('user_id', userId);
  if (error) throw error;
}

/** Dejar la familia: los datos quedan en este teléfono, pero ya no se sincronizan. */
export async function leaveFamily(): Promise<void> {
  const link = state.link;
  if (!link) return;
  const sb = await client();
  if (link.role !== 'owner' && state.userId) {
    await sb.from('family_members').delete().eq('family_id', link.familyId).eq('user_id', state.userId);
  }
  if (channel) await sb.removeChannel(channel);
  channel = null;
  outbox = {};
  saveOutbox();
  saveLink(null);
}
