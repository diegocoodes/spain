import type { Exercise } from '@/schemas/content';
import { db, statistics, type PracticeRun } from './database';
import { correct } from './study';
import { COMPLETION_XP } from './gamification';
export async function startPractice(lessonId: string, round: number, exerciseIds: string[]) {
  return db.transaction(
    'rw',
    [db.practice, db.attempts, db.progress, db.sessions, db.rewards],
    async () => {
      const active = (await db.practice.where('lessonId').equals(lessonId).toArray()).find(
        (r) => !r.completedAt,
      );
      if (active) return active;
      const [attempts, progress, sessions, rewards] = await Promise.all([
        db.attempts.toArray(),
        db.progress.toArray(),
        db.sessions.toArray(),
        db.rewards.toArray(),
      ]);
      const run: PracticeRun = {
        id: crypto.randomUUID(),
        lessonId,
        round,
        exerciseIds,
        answers: [],
        cursor: 0,
        startedAt: new Date().toISOString(),
        bonus: 0,
        xpBefore: statistics(attempts, progress, sessions, rewards).xp,
      };
      await db.practice.add(run);
      return run;
    },
  );
}
export async function answerPractice(runId: string, exercise: Exercise, answer: string) {
  return db.transaction('rw', [db.practice, db.attempts], async () => {
    const run = await db.practice.get(runId);
    if (!run || run.completedAt || run.exerciseIds[run.cursor] !== exercise.id)
      throw new Error('Esta rodada mudou. Reabra a atividade.');
    const previous = run.answers[run.cursor];
    if (previous) return previous;
    const result = correct(exercise, answer);
    const mastered = (await db.attempts.where('exerciseId').equals(exercise.id).toArray()).some(
      (a) => a.correct,
    );
    const entry = {
      exerciseId: exercise.id,
      answer,
      ...result,
      xp: result.correct && !mastered ? 10 : 0,
    };
    await db.attempts.add({
      id: crypto.randomUUID(),
      lessonId: run.lessonId,
      exerciseId: exercise.id,
      answer,
      ...result,
      createdAt: new Date().toISOString(),
    });
    await db.practice.update(runId, { answers: [...run.answers, entry] });
    return entry;
  });
}
export async function advancePractice(runId: string) {
  return db.transaction('rw', [db.practice, db.rewards], async () => {
    const run = await db.practice.get(runId);
    if (!run || run.completedAt) return run;
    if (!run.answers[run.cursor]) throw new Error('Responda à pergunta antes de continuar.');
    const cursor = run.cursor + 1;
    if (cursor < run.exerciseIds.length) {
      await db.practice.update(runId, { cursor });
      return { ...run, cursor };
    }
    const rewardId = `${run.lessonId}:round:${run.round}`;
    const bonus = run.round >= 0 && !(await db.rewards.get(rewardId)) ? COMPLETION_XP : 0;
    const completedAt = new Date().toISOString();
    if (bonus)
      await db.rewards.put({
        id: rewardId,
        lessonId: run.lessonId,
        xp: bonus,
        createdAt: completedAt,
      });
    const completed = { ...run, cursor, bonus, completedAt };
    await db.practice.put(completed);
    return completed;
  });
}
