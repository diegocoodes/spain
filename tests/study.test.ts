import { describe, it, expect, beforeEach } from 'vitest';
import { defaultSettings, schedule, correct, nextReview, calendarICS } from '@/lib/study';
import { db, repository, backupSchema, statistics } from '@/lib/database';
import { course, modules, sectionMinutes } from '@/content/course';
import { lessons } from '@/content/lessons';
import { lessonSchema } from '@/schemas/content';
import { guidedReply } from '@/lib/tutor';
describe('Calendário local', () => {
  it('gera 24 datas de 29/12/2026 a 18/03/2027', () => {
    const dates = Object.values(schedule(defaultSettings));
    expect(dates).toHaveLength(24);
    expect(dates[0]).toBe('2026-12-29');
    expect(dates[23]).toBe('2027-03-18');
    expect(new Set(dates).size).toBe(24);
  });
  it('muda dias e respeita pausas e férias', () => {
    const dates = Object.values(
      schedule({
        ...defaultSettings,
        days: [1, 3],
        pauses: ['2026-12-28'],
        vacationStart: '2026-12-30',
        vacationEnd: '2027-01-04',
      }),
    );
    expect(dates[0]).toBe('2027-01-06');
    expect(dates.every((d) => [1, 3].includes(new Date(`${d}T12:00:00`).getDay()))).toBe(true);
  });
  it('preserva concluídas e datas individuais', () => {
    const d = schedule(
      { ...defaultSettings, start: '2027-02-01' },
      { 'lesson-02': '2027-02-13' },
      { 'lesson-01': '2026-12-29' },
    );
    expect(d['lesson-01']).toBe('2026-12-29');
    expect(d['lesson-02']).toBe('2027-02-13');
  });
  it('rejeita ausência de dias', () =>
    expect(() => schedule({ ...defaultSettings, days: [] })).toThrow());
  it('exporta timezone explícito e 24 eventos', () => {
    const ics = calendarICS(
      schedule(defaultSettings),
      defaultSettings,
      Object.fromEntries(course.map((l) => [l.id, l.title])),
    );
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(24);
    expect(ics).toContain('TZID:America/Recife');
    expect(ics).toContain('DURATION:PT90M');
  });
});
describe('Contrato pedagógico', () => {
  it('possui 4 módulos, 24 planos e 3 aulas completas', () => {
    expect(modules).toHaveLength(4);
    expect(course).toHaveLength(24);
    expect(Object.keys(lessons)).toHaveLength(3);
    expect(sectionMinutes.reduce((a, b) => a + b, 0)).toBe(90);
  });
  it('valida 60 exercícios, 9 diálogos e referências únicas', () => {
    const ids = new Set<string>();
    for (const l of Object.values(lessons)) {
      expect(lessonSchema.safeParse(l).success).toBe(true);
      const dist: Record<string, number> = {};
      for (const e of l.exercises) {
        expect(ids.has(e.id)).toBe(false);
        ids.add(e.id);
        expect(course.some((p) => p.id === e.reference)).toBe(true);
        expect(correct(e, e.answers[0]).correct).toBe(true);
        if (e.type === 'choice' || e.type === 'interpretation')
          expect(e.options).toContain(e.answers[0]);
        if (e.type === 'order') expect(e.words.join(' ')).toBe(e.answers[0]);
        if (e.type === 'match')
          expect(e.pairs.map((p) => p.join(' → ')).join('; ')).toBe(e.answers[0]);
        dist[e.type] = (dist[e.type] ?? 0) + 1;
      }
      expect(dist).toEqual({
        choice: 4,
        gap: 4,
        dictation: 3,
        match: 3,
        order: 3,
        translation: 2,
        interpretation: 1,
      });
      expect(l.dialogues).toHaveLength(3);
      expect(l.dialogues.every((d) => d.lines.length >= 6)).toBe(true);
    }
    expect(ids.size).toBe(60);
  });
  it('normaliza espaços e caixa; aceita traduções previstas', () => {
    const ex = lessons['lesson-01'].exercises[17];
    expect(correct(ex, '  HOLA,   SOY DIEGO. ').correct).toBe(true);
    expect(correct(ex, 'Hola, me llamo Diego.').correct).toBe(true);
  });
  it('distingue acentuação e significado; preserva ñ', () => {
    const ex = lessons['lesson-01'].exercises[1];
    expect(correct(ex, 'tu')).toEqual({ correct: false, accent: true });
    const n = lessons['lesson-02'].exercises[4];
    expect(correct(n, 'n').correct).toBe(false);
  });
  it('repetição espaçada recua e progride', () => {
    expect(nextReview(4, 0, '2026-12-29')).toEqual({ level: 0, due: '2026-12-30' });
    expect(nextReview(0, 2, '2026-12-29')).toEqual({ level: 1, due: '2027-01-01' });
    expect(nextReview(5, 3, '2026-12-29').level).toBe(5);
  });
  it('pontuação usa IDs distintos e conserva primeira tentativa', () => {
    const a = {
      id: 'a',
      exerciseId: 'ex-1',
      lessonId: 'lesson-01',
      answer: 'x',
      correct: false,
      accent: false,
      createdAt: '2026-01-01',
    };
    const b = { ...a, id: 'b', correct: true, createdAt: '2026-01-02' };
    const c = { ...b, id: 'c', createdAt: '2026-01-03' };
    const stats = statistics([a, b, c], [], []);
    expect(stats.xp).toBe(10);
    expect(stats.first).toBe(0);
    expect(stats.latest).toBe(100);
    expect(stats.exercises).toBe(1);
  });
  it('guiado corrige um erro previsto sem avançar', () => {
    const r = guidedReply('Yo llamo Diego.', 0, 'lesson-01');
    expect(r.correction).toBe('Me llamo Diego.');
    expect(r.advance).toBe(false);
    expect(guidedReply('Me llamo Diego.', 0, 'lesson-01').advance).toBe(true);
  });
});
describe('Persistência e backup', () => {
  beforeEach(async () => {
    await db.transaction('rw', db.tables, async () => {
      for (const t of db.tables) await t.clear();
    });
  });
  it('aplica Fernanda ao perfil antigo sem reescrever os dados salvos', async () => {
    expect(db.name).toBe('hola-diego');
    await repository.savePreferences({ ...defaultSettings, name: 'Diego' });
    await repository.saveNote('general', 'Anotações', 'Diego escreveu esta nota.');
    const before = await repository.backup();
    expect((await repository.preferences()).name).toBe('Fernanda');
    expect((await repository.backup()).data).toEqual(before.data);
    expect((await db.settings.get('preferences'))?.value.name).toBe('Diego');
    await repository.savePreferences({ ...defaultSettings, name: 'Ana' });
    expect((await repository.preferences()).name).toBe('Ana');
  });
  it('salva e atualiza nota sem perder outras abas', async () => {
    await repository.saveNote('lesson-01', 'Anotações', 'Minha nota');
    await repository.saveNote('lesson-01', 'Dúvidas', 'Minha dúvida');
    await repository.saveNote('lesson-01', 'Anotações', 'Nota revisada');
    expect((await db.notes.get('lesson-01:Anotações'))?.text).toBe('Nota revisada');
    expect(await db.notes.count()).toBe(2);
  });
  it('navegar preserva conclusão e autoavaliação', async () => {
    await repository.complete('lesson-01', '2026-12-29');
    await repository.section('lesson-01', 4);
    expect((await db.progress.get('lesson-01'))?.completed).toBe(true);
  });
  it('exporta, valida e restaura todas as tabelas', async () => {
    await repository.saveNote('lesson-01', 'Anotações', 'Persistente');
    await repository.savePreferences({ ...defaultSettings, name: 'Diego Teste' });
    await repository.complete('lesson-01', '2026-12-29');
    const backup = await repository.backup();
    expect(backupSchema.safeParse(backup).success).toBe(true);
    await db.notes.clear();
    await repository.restore(backup);
    expect((await db.notes.get('lesson-01:Anotações'))?.text).toBe('Persistente');
    expect((await repository.preferences()).name).toBe('Diego Teste');
  });
  it('rejeita backup inválido sem apagar dados', async () => {
    await repository.saveNote('general', 'Anotações', 'Não apagar');
    await expect(repository.restore({ version: 9, data: {} })).rejects.toThrow();
    expect(await db.notes.count()).toBe(1);
  });
});
