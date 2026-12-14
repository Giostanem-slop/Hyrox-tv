import { groupCount, makeGroups } from './groups.js';
import { displayNames } from './names.js';
import { at, buildPhases, position } from './timer.js';
import type { LessonConfig, Student } from './types.js';

const student = (id: string, firstName: string, lastName = '', nickname = ''): Student => ({
  id,
  firstName,
  lastName,
  nickname,
});
const ids = (n: number) => Array.from({ length: n }, (_, i) => `s${i}`);

describe('nomi sulla TV', () => {
  it('usa il nome breve e aggiunge l’iniziale solo tra omonimi', () => {
    const names = displayNames([
      student('1', 'Marco', 'Rossi'),
      student('2', 'marco', 'Galli'),
      student('3', 'Alessandro', 'Bianchi', 'Ale'),
      student('4', 'Sara', 'Verdi'),
    ]);
    expect([...names.values()].sort()).toEqual(['Ale', 'Marco G.', 'Marco R.', 'Sara']);
  });

  it('allunga il cognome se le iniziali coincidono e numera i doppioni', () => {
    const names = displayNames([
      student('1', 'Luca', 'Bianchi'),
      student('2', 'Luca', 'Bruno'),
      student('3', 'Anna', 'Neri'),
      student('4', 'Anna', 'Neri'),
    ]);
    expect(names.get('1')).toBe('Luca Bi.');
    expect(names.get('2')).toBe('Luca Br.');
    expect(names.get('3')).not.toBe(names.get('4'));
  });
});

describe('gruppi', () => {
  it.each([18, 20, 22, 24, 26])('%i presenti: tutti assegnati, taglie corrette', (n) => {
    for (const [format, min, max] of [['pairs', 2, 3], ['fours', 3, 4]] as const) {
      const groups = makeGroups(ids(n), format);
      expect(groups.flatMap((g) => g.studentIds)).toEqual(ids(n));
      for (const g of groups) {
        expect(g.studentIds.length).toBeGreaterThanOrEqual(min);
        expect(g.studentIds.length).toBeLessThanOrEqual(max);
      }
    }
    expect(groupCount(n, 'halves')).toBe(2);
    expect(groupCount(n, 'thirds')).toBe(3);
  });

  it('con un dispari forma un gruppo da tre', () => {
    expect(makeGroups(ids(7), 'pairs').map((g) => g.studentIds.length)).toEqual([3, 2, 2]);
  });
});

describe('timer', () => {
  const config: LessonConfig = {
    format: 'pairs',
    workSec: 300,
    changeSec: 60,
    warmup: { enabled: false, runMinutes: 0, stepSeconds: 40 },
  };
  const phases = buildPhases(config, 3);

  it('alterna lavoro e cambio senza cambio finale', () => {
    expect(phases.map((p) => `${p.kind}${p.rotation}`)).toEqual([
      'prep0', 'work0', 'change1', 'work1', 'change2', 'work2',
    ]);
  });

  it('avanza da solo anche dopo più fasi e termina', () => {
    const timer = at('running', 0, 0, 0);
    expect(position(timer, phases, 61_000)).toMatchObject({ phaseIndex: 1, elapsedMs: 1000 });
    expect(position(timer, phases, 450_000)).toMatchObject({ phaseIndex: 3, elapsedMs: 30_000 });
    expect(position(timer, phases, 3_600_000).status).toBe('finished');
  });

  it('in pausa non avanza', () => {
    expect(position(at('paused', 1, 5000, 0), phases, 999_999)).toMatchObject({
      status: 'paused',
      phaseIndex: 1,
      elapsedMs: 5000,
    });
  });

  it('mette il riscaldamento prima del circuito', () => {
    const withWarmup = buildPhases(
      { ...config, warmup: { enabled: true, runMinutes: 10, stepSeconds: 40 } },
      1,
    );
    expect(withWarmup.map((p) => p.kind)).toEqual([
      'run', 'warmup', 'warmup', 'warmup', 'warmup', 'warmup', 'prep', 'work',
    ]);
  });
});
