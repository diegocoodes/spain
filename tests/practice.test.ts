import { beforeEach, describe, expect, it } from 'vitest';
import Dexie from 'dexie';
import { db, StudyDatabase, repository, statistics, backupSchema } from '@/lib/database';
import { startPractice, answerPractice, advancePractice } from '@/lib/practice';
import { lessons } from '@/content/lessons';
import { textPractice } from '@/content/text-practice';
import { levelFromXP } from '@/lib/gamification';
import { recordedClip, recordedSequence } from '@/lib/narration';
const exercises = lessons['lesson-01'].exercises.map(textPractice);
beforeEach(async () => {
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) await t.clear();
  });
});
describe('Rodadas e níveis', () => {
  it('as 60 perguntas podem ser respondidas sem áudio, preservando os ditados anteriores', () => {
    for (const l of Object.values(lessons)) {
      const adapted = l.exercises.map(textPractice);
      expect(adapted).toHaveLength(20);
      expect(adapted.some((e) => e.type === 'dictation')).toBe(false);
      expect(l.exercises.filter((e) => e.type === 'dictation')).toHaveLength(3);
      for (const e of l.exercises.filter((e) => e.type === 'dictation'))
        expect(textPractice(e).id).toBe(`${e.id}-text`);
    }
  });
  it('retoma a rodada e não duplica uma resposta ou XP com envios repetidos', async () => {
    const run = await startPractice(
      'lesson-01',
      0,
      exercises.slice(0, 5).map((e) => e.id),
    );
    const [a, b] = await Promise.all([
      answerPractice(run.id, exercises[0], exercises[0].answers[0]),
      answerPractice(run.id, exercises[0], exercises[0].answers[0]),
    ]);
    expect(a.xp).toBe(10);
    expect(b.xp).toBe(10);
    expect(await db.attempts.count()).toBe(1);
    expect(
      (
        await startPractice(
          'lesson-01',
          1,
          exercises.slice(5, 10).map((e) => e.id),
        )
      ).id,
    ).toBe(run.id);
    expect((await db.practice.get(run.id))?.answers).toHaveLength(1);
  });
  it('bloqueia avanço antes da resposta e registra erro sem retirar pontos', async () => {
    const run = await startPractice(
      'lesson-01',
      0,
      exercises.slice(0, 5).map((e) => e.id),
    );
    await expect(advancePractice(run.id)).rejects.toThrow();
    const a = await answerPractice(run.id, exercises[0], 'errado');
    expect(a.correct).toBe(false);
    expect(a.xp).toBe(0);
  });
  it('concede 50 XP de acertos mais 20 XP na conclusão, sem duplicar ao repetir', async () => {
    async function finish() {
      const run = await startPractice(
        'lesson-01',
        0,
        exercises.slice(0, 5).map((e) => e.id),
      );
      for (const e of exercises.slice(0, 5)) {
        await answerPractice(run.id, e, e.answers[0]);
        await advancePractice(run.id);
      }
      return (await db.practice.get(run.id))!;
    }
    const first = await finish();
    expect(first.bonus).toBe(20);
    expect(first.completedAt).toBeTruthy();
    const second = await finish();
    expect(second.bonus).toBe(0);
    expect(second.answers.reduce((n, a) => n + a.xp, 0)).toBe(0);
    expect(statistics(await db.attempts.toArray(), [], [], await db.rewards.toArray()).xp).toBe(70);
    expect(await db.rewards.count()).toBe(1);
  });
  it('evolui a cada 100 XP sem inventar proficiência', () => {
    expect(levelFromXP(0)).toMatchObject({ level: 1, current: 0 });
    expect(levelFromXP(99).level).toBe(1);
    expect(levelFromXP(100)).toMatchObject({ level: 2, current: 0 });
    expect(levelFromXP(280)).toMatchObject({ level: 3, current: 80 });
  });
  it('tem gravação para todo o vocabulário e nove diálogos completos', () => {
    for (const l of Object.values(lessons)) {
      for (const v of l.vocabulary) expect(recordedClip(v.es), v.es).toBeDefined();
      for (const d of l.dialogues) {
        for (const line of d.lines) expect(recordedSequence(line.es), line.es).toBeDefined();
        expect(recordedSequence(d.lines.map((x) => x.es).join(' ')), d.id).toBeDefined();
      }
    }
  });
});
describe('Compatibilidade dos dados anteriores', () => {
  it('aceita backup versão 1 sem os novos campos e preserva todas as tabelas antigas', async () => {
    await repository.saveNote('lesson-01', 'Anotações', 'Não perder');
    const original = await repository.backup();
    const old = JSON.parse(JSON.stringify(original));
    old.version = 1;
    delete old.data.practice;
    delete old.data.rewards;
    expect(backupSchema.safeParse(old).success).toBe(true);
    await repository.restore(old);
    expect((await db.notes.get('lesson-01:Anotações'))?.text).toBe('Não perder');
    expect(await db.rewards.count()).toBe(0);
  });
  it('inclui rodada, bônus e sons no backup novo', async () => {
    await repository.savePreferences({ ...(await repository.preferences()), rewardSounds: false });
    await startPractice(
      'lesson-01',
      0,
      exercises.slice(0, 5).map((e) => e.id),
    );
    const backup = await repository.backup();
    await repository.restore(backup);
    expect(await db.practice.count()).toBe(1);
    expect((await repository.preferences()).rewardSounds).toBe(false);
  });
  it('migra IndexedDB v1 para v2 sem recriar banco ou apagar notas', async () => {
    const name = `migration-${crypto.randomUUID()}`;
    const old = new Dexie(name);
    old.version(1).stores({
      progress: 'id',
      attempts: 'id, exerciseId, lessonId, createdAt',
      notes: 'id, lessonId, tab',
      words: 'id,lessonId,due,category',
      sessions: 'id,date,lessonId',
      messages: 'id,conversation,createdAt',
      settings: 'id',
      dates: 'id',
    });
    await old.table('notes').put({ id: 'existing', text: 'Minha nota original' });
    await old.table('settings').put({ id: 'preferences', value: { name: 'Diego original' } });
    old.close();
    const next = new StudyDatabase(name);
    await next.open();
    expect((await next.notes.get('existing'))?.text).toBe('Minha nota original');
    expect((await next.settings.get('preferences'))?.value.name).toBe('Diego original');
    expect(await next.practice.count()).toBe(0);
    next.close();
    await Dexie.delete(name);
  });
});
