'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Flame,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Exercise } from '@/schemas/content';
import { textPractice } from '@/content/text-practice';
import { useStudy } from '@/hooks/use-study';
import { repository } from '@/lib/database';
import { advancePractice, answerPractice, startPractice } from '@/lib/practice';
import { levelFromXP, ROUND_SIZE } from '@/lib/gamification';
import { playRewardSound, stopRewardSound } from '@/lib/reward-sounds';
import { ExerciseCard } from './exercises';
import { Luma } from './luma';
import { ProgressBar } from './home';
import { Button } from './ui/button';
export function Practice({ lessonId, exercises }: { lessonId: string; exercises: Exercise[] }) {
  const s = useStudy(),
    [runId, setRunId] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const focus = useRef<HTMLDivElement>(null);
  const items = exercises.map(textPractice),
    runs = s.practice.filter((r) => r.lessonId === lessonId);
  const active = runs.find((r) => !r.completedAt),
    run = runs.find((r) => r.id === runId);
  const level = levelFromXP(s.stats.xp);
  useEffect(() => () => stopRewardSound(), []);
  async function start(
    round: number,
    ids = items.slice(round * ROUND_SIZE, (round + 1) * ROUND_SIZE).map((e) => e.id),
  ) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const started = await startPractice(lessonId, round, ids);
      setRunId(started.id);
    } catch {
      setError('Não foi possível abrir a rodada. Seus dados continuam salvos.');
    } finally {
      setBusy(false);
    }
  }
  async function next() {
    if (!run || busy) return;
    setBusy(true);
    try {
      const result = await advancePractice(run.id);
      if (result?.completedAt) playRewardSound('complete', s.settings.rewardSounds);
      requestAnimationFrame(() => focus.current?.focus());
    } catch {
      setError('Não foi possível avançar. Tente novamente.');
    } finally {
      setBusy(false);
    }
  }
  const latest = new Map(
    s.attempts.filter((a) => a.lessonId === lessonId).map((a) => [a.exerciseId, a]),
  );
  const errors = items.filter((e) => latest.get(e.id)?.correct === false);
  const history = (
    <details className="practice-history">
      <summary>
        Histórico de tentativas ({s.attempts.filter((a) => a.lessonId === lessonId).length})
      </summary>
      {s.attempts
        .filter((a) => a.lessonId === lessonId)
        .slice(-30)
        .reverse()
        .map((a) => (
          <p key={a.id}>
            {a.exerciseId.split('-ex-')[1]} · {a.correct ? 'Correto' : 'Revisar'} ·{' '}
            {new Date(a.createdAt).toLocaleString('pt-BR')}
          </p>
        ))}
    </details>
  );
  const soundControl = (
    <button
      className="practice-sound"
      aria-label={s.settings.rewardSounds ? 'Silenciar efeitos' : 'Ativar efeitos'}
      aria-pressed={s.settings.rewardSounds}
      onClick={() => {
        stopRewardSound();
        void repository.savePreferences({ ...s.settings, rewardSounds: !s.settings.rewardSounds });
      }}
    >
      {s.settings.rewardSounds ? <Volume2 size={18} /> : <VolumeX size={18} />}
      <span>{s.settings.rewardSounds ? 'Sons ligados' : 'Sem som'}</span>
    </button>
  );
  if (!s.ready)
    return (
      <div className="notice" role="status">
        Abrindo seu progresso…
      </div>
    );
  if (run?.completedAt) {
    const earned = run.answers.reduce((n, a) => n + a.xp, 0) + run.bonus,
      correct = run.answers.filter((a) => a.correct).length;
    const previousLevel = levelFromXP(run.xpBefore).level;
    return (
      <section className="practice-result" ref={focus} tabIndex={-1}>
        <div className="result-sparkles" aria-hidden="true">
          ✧ · ✦ · ✧
        </div>
        <Luma mood="achievement" />
        <div className="eyebrow">UM PASSO A MAIS. MUITO PARA CELEBRAR.</div>
        <h2>Rodada concluída!</h2>
        <p>
          {correct === run.answers.length
            ? '¡Excelente! Você acertou todas.'
            : 'Cada tentativa ensina. Vamos levar o que aprendemos para a próxima!'}
        </p>
        <div className="result-stats">
          <div>
            <Sparkles size={22} />
            <strong>+{earned}</strong>
            <span>XP conquistados</span>
          </div>
          <div>
            <TargetIcon />
            <strong>
              {correct}/{run.answers.length}
            </strong>
            <span>acertos nesta rodada</span>
          </div>
          <div>
            <Trophy size={22} />
            <strong>{level.level}</strong>
            <span>seu nível de prática</span>
          </div>
        </div>
        <div className="result-level">
          <div className="row spread">
            <strong>
              {level.level > previousLevel ? 'Você subiu de nível!' : `Nível ${level.level}`}
            </strong>
            <small>
              {level.current}/{level.required} XP
            </small>
          </div>
          <ProgressBar value={level.current} />
          <p>
            Faltam {100 - level.current} XP para o nível {level.level + 1}. Este nível representa
            prática, não proficiência.
          </p>
        </div>
        <div className="result-bonus">
          {run.bonus
            ? `+${run.bonus} XP pela primeira conclusão desta rodada.`
            : 'Bônus desta rodada já conquistado. Repetir não duplica pontos.'}
        </div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Button
            onClick={() => {
              setRunId(null);
              focus.current?.focus();
            }}
          >
            Escolher próxima rodada <ArrowRight size={16} />
          </Button>
          {errors.length > 0 && (
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() =>
                void start(
                  -1,
                  errors.map((e) => e.id),
                )
              }
            >
              <RotateCcw size={16} />
              Praticar os erros
            </Button>
          )}
          <Button asChild variant="ghost">
            <Link href="/curso">Voltar ao curso</Link>
          </Button>
        </div>
        {soundControl}
        {history}
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
      </section>
    );
  }
  if (run) {
    const ex = items.find((e) => e.id === run.exerciseIds[run.cursor]);
    if (!ex)
      return (
        <p className="notice">
          Esta rodada usa conteúdo que mudou. Volte ao curso para iniciar uma nova atividade.
        </p>
      );
    const streak = run.answers.reduce((n, a) => (a.correct ? n + 1 : 0), 0);
    return (
      <section className="practice-session" ref={focus} tabIndex={-1}>
        <div className="practice-session-top">
          <button aria-label="Pausar rodada e voltar" onClick={() => setRunId(null)}>
            <ArrowLeft size={20} />
          </button>
          <ProgressBar value={(run.cursor / run.exerciseIds.length) * 100} />
          <span>
            {run.cursor + 1}/{run.exerciseIds.length}
          </span>
          {soundControl}
        </div>
        <div className="practice-session-label">
          <span>
            RODADA {run.round < 0 ? 'DE REVISÃO' : String(run.round + 1).padStart(2, '0')} · UMA
            PERGUNTA DE CADA VEZ
          </span>
          {streak > 1 && (
            <strong>
              <Flame size={16} />
              {streak} seguidas!
            </strong>
          )}
        </div>
        <ExerciseCard
          key={`${run.id}:${run.cursor}`}
          ex={ex}
          index={run.cursor + 1}
          total={run.exerciseIds.length}
          saved={run.answers[run.cursor]}
          onAnswer={async (answer) => {
            const result = await answerPractice(run.id, ex, answer);
            playRewardSound(result.correct ? 'correct' : 'incorrect', s.settings.rewardSounds);
            return result;
          }}
          onContinue={() => void next()}
        />
        <div className="practice-session-note">
          <Check size={13} />
          Seu progresso é salvo a cada resposta. Você pode continuar depois.
        </div>
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
      </section>
    );
  }
  return (
    <section className="practice-picker" ref={focus} tabIndex={-1}>
      <div className="row spread">
        <div className="eyebrow">5 PERGUNTAS · POUCOS MINUTOS · UM NOVO PASSO</div>
        {soundControl}
      </div>
      <div className="practice-intro">
        <div>
          <span className="tag">Seu espanhol em movimento</span>
          <h2>
            Pequenas rodadas.
            <br />
            Grandes descobertas.
          </h2>
          <p>
            Escolha uma atividade, responda no seu ritmo e acompanhe sua evolução. Tudo funciona sem
            ouvir ou falar.
          </p>
          <div className="practice-level-mini">
            <Trophy size={18} />
            <strong>Nível {level.level}</strong>
            <span>{s.stats.xp} XP no total</span>
          </div>
        </div>
        <Luma mood="welcome" />
      </div>
      {active && (
        <div className="practice-resume">
          <div>
            <strong>Uma rodada espera por você</strong>
            <p>
              {active.answers.length}/{active.exerciseIds.length} respondidas. Continue de onde
              parou.
            </p>
          </div>
          <Button onClick={() => setRunId(active.id)}>
            <Play size={16} />
            Continuar rodada
          </Button>
        </div>
      )}
      <div className="practice-rounds">
        {Array.from({ length: Math.ceil(items.length / ROUND_SIZE) }, (_, i) => {
          const completed = runs.filter((r) => r.round === i && r.completedAt).at(-1);
          return (
            <button key={i} disabled={busy || !!active} onClick={() => void start(i)}>
              <span className={`round-bubble ${completed ? 'done' : ''}`}>
                {completed ? <Check size={25} /> : <span>{i + 1}</span>}
              </span>
              <span className="round-copy">
                <strong>
                  {
                    [
                      'Primeiras descobertas',
                      'Complete as ideias',
                      'Conecte as palavras',
                      'Leve para a vida real',
                    ][i]
                  }
                </strong>
                <small>
                  5 perguntas ·{' '}
                  {completed ? 'Concluída · praticar novamente' : '+20 XP na primeira conclusão'}
                </small>
              </span>
              <ArrowRight size={19} />
            </button>
          );
        })}
      </div>
      {errors.length > 0 && !active && (
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() =>
            void start(
              -1,
              errors.map((e) => e.id),
            )
          }
        >
          <RotateCcw size={16} />
          Revisar {errors.length} perguntas que errei
        </Button>
      )}
      <p className="practice-fineprint">
        10 XP por pergunta acertada pela primeira vez e 20 XP ao concluir cada rodada inédita. Errar
        não tira pontos.
      </p>
      {history}
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
function TargetIcon() {
  return <Check size={22} />;
}
