'use client';
import { useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import type { Exercise } from '@/schemas/content';
import { type PracticeAnswer } from '@/lib/database';
import { Button } from './ui/button';
import { SpanishText } from './audio';
import { Keyboard } from './keyboard';
import { Practice } from './practice';
export function shuffle<T>(items: T[]): T[] {
  return items
    .map((v, i) => ({ v, key: Math.sin((i + 1) * 197.3) }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.v);
}
export function ExerciseSet({ lessonId, exercises }: { lessonId: string; exercises: Exercise[] }) {
  return <Practice lessonId={lessonId} exercises={exercises} />;
}
export function ExerciseCard({
  ex,
  index,
  total = 5,
  saved,
  onAnswer,
  onContinue,
}: {
  ex: Exercise;
  index: number;
  total?: number;
  saved?: PracticeAnswer;
  onAnswer: (answer: string) => Promise<PracticeAnswer>;
  onContinue: () => void;
}) {
  const [answer, setAnswer] = useState(saved?.answer ?? ''),
    [hint, setHint] = useState(false),
    [feedback, setFeedback] = useState<PracticeAnswer | null>(saved ?? null),
    [pending, setPending] = useState(false),
    [error, setError] = useState('');
  const [tokens, setTokens] = useState<number[]>([]),
    [selected, setSelected] = useState<number | null>(null),
    [pairs, setPairs] = useState<Record<number, string>>({});
  const ref = useRef<HTMLInputElement>(null);
  const options = useMemo(
    () => (ex.type === 'choice' || ex.type === 'interpretation' ? shuffle(ex.options) : []),
    [ex],
  );
  const words = useMemo(
    () => (ex.type === 'order' ? shuffle(ex.words.map((word, id) => ({ word, id }))) : []),
    [ex],
  );
  const rights = useMemo(
    () => (ex.type === 'match' ? shuffle(ex.pairs.map((p) => p[1])) : []),
    [ex],
  );
  const typeNames = {
    choice: 'Múltipla escolha',
    gap: 'Complete a lacuna',
    dictation: 'Ditado',
    match: 'Ligue as palavras',
    order: 'Monte a frase',
    translation: 'Tradução em contexto',
    interpretation: 'Interpretação',
  };
  async function submit() {
    if (pending || feedback) return;
    if (
      ex.type === 'order'
        ? tokens.length !== words.length
        : ex.type === 'match'
          ? Object.keys(pairs).length !== ex.pairs.length
          : !answer.trim()
    )
      return;
    setPending(true);
    try {
      const value =
        ex.type === 'order'
          ? tokens.map((id) => words.find((w) => w.id === id)!.word).join(' ')
          : ex.type === 'match'
            ? ex.pairs.map((p, i) => `${p[0]} → ${pairs[i] ?? ''}`).join('; ')
            : answer;
      const result = await onAnswer(value);
      setFeedback(result);
      setError('');
    } catch {
      setError('Não foi possível salvar a tentativa. Tente novamente.');
    } finally {
      setPending(false);
    }
  }
  return (
    <article className="exercise">
      <div className="exercise-meta">
        <span>
          {String(index).padStart(2, '0')} / {total}
        </span>
        <span>{typeNames[ex.type]}</span>
        <span>{ex.skill}</span>
      </div>
      <h3>{ex.prompt}</h3>
      {ex.type === 'interpretation' && (
        <div className="notice" lang="es" style={{ whiteSpace: 'pre-line' }}>
          {ex.passage}
        </div>
      )}
      {ex.type === 'dictation' && (
        <div>
          <SpanishText text={ex.audio} hidden />
          <p className="muted" style={{ fontSize: '.75rem' }}>
            Ouça antes de responder. A transcrição aparece na correção. Se não houver voz espanhola,
            configure-a para praticar esta atividade.
          </p>
        </div>
      )}
      {(ex.type === 'choice' || ex.type === 'interpretation') && (
        <div
          className="options"
          role="radiogroup"
          aria-label={`Alternativas do exercício ${index}`}
        >
          {options.map((o) => (
            <label key={o}>
              <input
                type="radio"
                name={ex.id}
                value={o}
                checked={answer === o}
                disabled={!!feedback}
                onChange={() => setAnswer(o)}
              />
              <span lang="es">{o}</span>
            </label>
          ))}
        </div>
      )}
      {['gap', 'dictation', 'translation'].includes(ex.type) && (
        <>
          <label>
            {' '}
            Sua resposta
            <input
              ref={ref}
              value={answer}
              disabled={!!feedback}
              onChange={(e) => setAnswer(e.target.value)}
              autoComplete="off"
              onKeyDown={(e) => {
                if (e.key === 'Enter') void submit();
              }}
            />
          </label>
          <Keyboard target={ref} onChange={setAnswer} />
        </>
      )}
      {ex.type === 'order' && (
        <>
          <div
            className="tokens"
            aria-label="Sua frase"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const id = Number(e.dataTransfer.getData('text/plain'));
              if (!tokens.includes(id) && words.some((w) => w.id === id))
                setTokens([...tokens, id]);
            }}
          >
            {tokens.length ? (
              tokens.map((id, i) => (
                <button
                  key={`${id}:${i}`}
                  disabled={!!feedback}
                  onClick={() => setTokens(tokens.filter((_, j) => j !== i))}
                  aria-label={`Remover ${words.find((w) => w.id === id)!.word}`}
                >
                  {words.find((w) => w.id === id)!.word}
                </button>
              ))
            ) : (
              <span className="muted" style={{ fontSize: '.8rem' }}>
                Clique, toque ou arraste as palavras para cá.
              </span>
            )}
          </div>
          <div className="tokens" aria-label="Palavras disponíveis">
            {words
              .filter((w) => !tokens.includes(w.id))
              .map((w) => (
                <button
                  key={w.id}
                  draggable={!feedback}
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', String(w.id))}
                  disabled={!!feedback}
                  onClick={() => setTokens([...tokens, w.id])}
                >
                  {w.word}
                </button>
              ))}
          </div>
        </>
      )}
      {ex.type === 'match' && (
        <>
          <p className="muted" style={{ fontSize: '.78rem' }}>
            Selecione uma palavra à esquerda e depois sua associação à direita. Você também pode
            arrastar; cada escolha pode ser refeita antes de corrigir.
          </p>
          <div className="match-grid">
            <div>
              {ex.pairs.map(([left], i) => (
                <button
                  key={left}
                  disabled={!!feedback}
                  style={{ display: 'block', width: '100%', marginBottom: 7 }}
                  className={selected === i ? 'selected' : ''}
                  aria-pressed={selected === i}
                  draggable={!feedback}
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', String(i))}
                  onClick={() => setSelected(i)}
                >
                  {left}
                  {pairs[i] && <small style={{ display: 'block' }}>→ {pairs[i]}</small>}
                </button>
              ))}
            </div>
            <div>
              {rights.map((right) => (
                <button
                  key={right}
                  style={{ display: 'block', width: '100%', marginBottom: 7 }}
                  disabled={!!feedback}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const i = Number(e.dataTransfer.getData('text/plain'));
                    if (Number.isInteger(i) && i >= 0 && i < ex.pairs.length)
                      setPairs({ ...pairs, [i]: right });
                  }}
                  onClick={() => {
                    if (selected !== null) {
                      setPairs({ ...pairs, [selected]: right });
                      setSelected(null);
                    }
                  }}
                >
                  {right}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      <div className="exercise-actions">
        {!feedback && (
          <Button
            disabled={
              pending ||
              (ex.type === 'order'
                ? tokens.length !== words.length
                : ex.type === 'match'
                  ? Object.keys(pairs).length !== ex.pairs.length
                  : !answer.trim())
            }
            onClick={() => void submit()}
          >
            {pending ? 'Salvando…' : 'Conferir resposta'}
            <Check size={14} />
          </Button>
        )}
        <Button variant="ghost" onClick={() => setHint(!hint)}>
          {' '}
          {hint ? 'Esconder dica' : 'Mostrar dica'}
        </Button>
        {feedback && (
          <Button variant="secondary" onClick={onContinue}>
            {index === total ? 'Ver resultado' : 'Continuar'}
          </Button>
        )}
      </div>
      {hint && <p className="notice">{ex.hint}</p>}
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
      {feedback && (
        <div className={`feedback ${feedback.correct ? 'correct' : ''}`} role="status">
          <strong>
            {feedback.correct
              ? '¡Muy bien! Resposta correta.'
              : feedback.accent
                ? 'Quase lá! Confira a acentuação.'
                : 'Vamos revisar juntos.'}
          </strong>
          {feedback.correct && (
            <span className="answer-xp">
              {feedback.xp ? `+${feedback.xp} XP` : 'Já conquistado · praticar reforça!'}
            </span>
          )}
          {!feedback.correct && (
            <p>
              Resposta de referência: <span lang="es">{ex.answers[0]}</span>
            </p>
          )}
          <p>{ex.explanation}</p>
        </div>
      )}
    </article>
  );
}
