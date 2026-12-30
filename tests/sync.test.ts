import { beforeAll, describe, expect, it } from 'vitest';

// localStorage mínimo para el entorno de pruebas (node).
const mem = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0
};
mem.set('glucly.ketones', JSON.stringify({ p1: [{ time: 1000, mmol: 0.4 }] }));

const store = await import('../src/data/store');

describe('sincronización: lo que se manda y lo que llega', () => {
  const sent: { kind: string; id: string; data: unknown }[] = [];
  beforeAll(async () => {
    await store.initStore();
    store.setChangeHook((kind, id, data) => sent.push({ kind, id, data }));
  });

  it('migra las cetonas del formato anterior', () => {
    expect(store.getState().ketones).toEqual([{ id: 'p1@1000', patientId: 'p1', time: 1000, mmol: 0.4 }]);
  });

  it('manda los cambios reales y nunca los de demo', async () => {
    await store.seedDemo();
    expect(sent).toHaveLength(0);
    const p = { ...store.newPatient('Real'), id: 'real1' };
    await store.savePatient(p);
    await store.saveDose({ id: 'd1', patientId: 'real1', time: 5, units: 2, insulin: 'rapid' });
    await store.saveDose({ id: 'd2', patientId: 'demo7', time: 5, units: 2, insulin: 'rapid' });
    await store.deleteDose('d1');
    store.treatHypo('real1', 60);
    expect(sent.map((s) => `${s.kind}:${s.id}:${s.data ? 'put' : 'del'}`)).toEqual([
      'patient:real1:put', 'dose:d1:put', 'dose:d1:del', expect.stringMatching(/^hypo:h\d+:put$/)
    ]);
  });

  it('aplica lo que llega sin volver a mandarlo', async () => {
    const before = sent.length;
    await store.applyRemote([
      { kind: 'dose', id: 'r1', data: { id: 'r1', patientId: 'real1', time: 9, units: 1, insulin: 'basal' } },
      { kind: 'ketone', id: 'p1@1000', data: null }
    ]);
    expect(sent.length).toBe(before);
    expect(store.getState().doses.some((d) => d.id === 'r1')).toBe(true);
    expect(store.getState().ketones).toHaveLength(0);
  });

  it('en solo lectura no guarda nada', async () => {
    store.setReadOnly(true);
    await store.saveDose({ id: 'x', patientId: 'real1', time: 1, units: 1, insulin: 'rapid' });
    expect(store.getState().doses.some((d) => d.id === 'x')).toBe(false);
    store.setReadOnly(false);
  });

  it('al unirse a una familia borra solo los datos reales', async () => {
    expect(store.syncableSnapshot().every((c) => !String((c.data as { patientId?: string }).patientId ?? c.id).startsWith('demo'))).toBe(true);
    await store.clearRealData();
    expect(store.getState().patients.every(store.isDemo)).toBe(true);
    expect(store.syncableSnapshot()).toHaveLength(0);
  });
});
