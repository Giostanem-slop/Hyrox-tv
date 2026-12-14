import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configure } from '../src/setup.js';

describe('API', () => {
  let app: NestExpressApplication;
  let dir: string;

  beforeEach(async () => {
    dir = mkdtempSync(join(tmpdir(), 'hyrox-'));
    process.env.DATA_DIR = dir;
    process.env.REMOTE_PIN = '4321';
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    configure(app);
    await app.init();
  });

  afterEach(async () => {
    vi.useRealTimers();
    await app.close();
    rmSync(dir, { recursive: true, force: true });
  });

  const api = () => request(app.getHttpServer());
  const send = (method: 'get' | 'post' | 'put' | 'patch' | 'delete', url: string, body?: object) =>
    api()[method](`/api/${url}`).set('x-pin', '4321').send(body);

  async function lesson(present = 22) {
    const students = (await send('post', 'students/demo').expect(201)).body as { id: string }[];
    return send('post', 'lesson', {
      format: 'pairs',
      workSec: 300,
      changeSec: 60,
      warmup: { enabled: false, runMinutes: 0, stepSeconds: 40 },
      presentIds: students.slice(0, present).map((s) => s.id),
    }).expect(201);
  }

  it('la TV legge senza PIN, la rubrica e i comandi no', async () => {
    await api().get('/api/state').expect(200);
    await api().get('/api/students').expect(401);
    await api().post('/api/lesson/start').set('x-pin', '0000').expect(401);
  });

  it('gestisce esercizi predefiniti modificabili dal PIN', async () => {
    const list = (await api().get('/api/exercises').expect(200)).body as { id: string; name: string }[];
    expect(list.map((e) => e.id)).toContain('run');

    const created = await send('post', 'exercises', { name: 'New exercise', category: 'funzionale' }).expect(201);
    expect(created.body.name).toBe('New exercise');

    await send('put', `exercises/${created.body.id}`, { name: 'Renamed', category: 'hyrox' }).expect(200);
    const renamed = (await api().get('/api/exercises')).body as { id: string; name: string; category: string }[];
    expect(renamed.find((e) => e.id === created.body.id)).toMatchObject({ name: 'Renamed', category: 'hyrox' });

    await send('delete', `exercises/${created.body.id}`).expect(204);
  });

  it('segna e persiste gli allievi presenti di default', async () => {
    const s = await send('post', 'students', { firstName: 'Default', lastName: 'Test', nickname: '', defaultPresent: false }).expect(201);
    expect(s.body.defaultPresent).toBe(false);
    const list = (await send('get', 'students').expect(200)).body as { id: string; defaultPresent: boolean }[];
    expect(list.find((x) => x.id === s.body.id)?.defaultPresent).toBe(false);
    await send('put', `students/${s.body.id}`, { firstName: 'Default', lastName: 'Test', nickname: '', defaultPresent: true }).expect(200);
    const list2 = (await send('get', 'students')).body as { id: string; defaultPresent: boolean }[];
    expect(list2.find((x) => x.id === s.body.id)?.defaultPresent).toBe(true);
  });

  it('prepara 22 presenti a coppie senza esporre i cognomi', async () => {
    const res = await lesson();
    expect(res.body.lesson.groups).toHaveLength(11);
    expect(res.body.lesson.stations).toHaveLength(11);
    expect(JSON.stringify(res.body)).not.toContain('Rossi');
  });

  it('rifiuta dati non validi', async () => {
    await send('post', 'lesson', { format: 'x', presentIds: [] }).expect(400);
    await send('post', 'students', { firstName: '   ' }).expect(400);
  });

  it('un doppio tocco su salta avanza di una sola fase', async () => {
    await lesson();
    await send('post', 'lesson/start').expect(200);
    await send('post', 'lesson/skip', { fromPhase: 0 }).expect(200);
    const res = await send('post', 'lesson/skip', { fromPhase: 0 }).expect(200);
    expect(res.body.lesson.timer.phaseIndex).toBe(1);
  });

  it('non sovrascrive una lezione in corso', async () => {
    await lesson();
    await send('post', 'lesson/start').expect(200);
    await send('post', 'lesson', {
      format: 'fours',
      workSec: 300,
      changeSec: 60,
      warmup: { enabled: false, runMinutes: 0, stepSeconds: 40 },
      presentIds: ['x'],
    }).expect(409);
  });

  it('+1 minuto allunga solo la fase in corso', async () => {
    await lesson();
    await send('post', 'lesson/start').expect(200);
    const res = await send('post', 'lesson/add-minute', { fromPhase: 0 }).expect(200);
    expect(res.body.lesson.phases[0].durationSec).toBe(120);
    expect(res.body.lesson.phases[1].durationSec).toBe(300);
  });

  it('spostare un gruppo scambia le stazioni senza sovrapposizioni', async () => {
    await lesson();
    const res = await send('post', 'lesson/move-group', { groupId: 'g1', stationIndex: 3 }).expect(200);
    const stations = (res.body.lesson.groups as { id: string; station: number }[]).map((g) => g.station);
    expect(new Set(stations).size).toBe(stations.length);
    expect(stations[0]).toBe(3);
  });

  it('un ritardatario entra in un gruppo, un allievo può uscire', async () => {
    await lesson();
    const students = (await send('get', 'students').expect(200)).body as { id: string }[];
    const before = (await api().get('/api/state')).body.lesson.groups.flatMap(
      (g: { members: { id: string }[] }) => g.members.map((m) => m.id),
    ) as string[];
    const late = students.find((s) => !before.includes(s.id))!.id;
    const added = await send('post', 'lesson/students', { studentId: late }).expect(201);
    expect(added.body.lesson.groups).toHaveLength(11);
    const removed = await send('delete', `lesson/students/${late}`).expect(200);
    expect(JSON.stringify(removed.body)).not.toContain(late);
  });
});
