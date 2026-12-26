'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, NotebookPen, Check, X, BookmarkPlus } from 'lucide-react';
import { course, sectionNames, sectionMinutes } from '@/content/course';
import { lessons } from '@/content/lessons';
import { useStudy } from '@/hooks/use-study';
import { db, repository } from '@/lib/database';
import { localDate } from '@/lib/study';
import { SpanishText, speak, pauseNarration } from './audio';
import { recordedClip } from '@/lib/narration';
import { Button } from './ui/button';
import { Notebook } from './notebook';
import { ExerciseSet } from './exercises';
import { Alphabet, NumberTools } from './practice-tools';
import { Tutor } from './tutor';
import { ProgressBar } from './home';
export function Lesson({ id }: { id: string }) {
  const s = useStudy(),
    [drawer, setDrawer] = useState(false),
    [message, setMessage] = useState('');
  const drawerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!drawer) return;
    const previous = document.activeElement as HTMLElement | null;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawer(false);
      if (event.key !== 'Tab') return;
      const elements = drawerRef.current?.querySelectorAll<HTMLElement>(
        'button, input, textarea, select, a[href], summary',
      );
      if (!elements?.length) return;
      const first = elements[0],
        last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handler);
    return () => {
      document.removeEventListener('keydown', handler);
      previous?.focus();
    };
  }, [drawer]);
  const progress = s.progress.find((p) => p.id === id),
    section = progress?.section ?? 0,
    plan = course.find((l) => l.id === id)!,
    content = lessons[id];
  if (!content)
    return (
      <>
        <Link href="/curso" className="button button-ghost">
          <ArrowLeft size={16} /> Voltar ao plano
        </Link>
        <div className="panel">
          <span className="tag neutral">Conteúdo em preparação</span>
          <h1 lang="es" style={{ marginTop: 20 }}>
            {plan.title}
          </h1>
          <p>{plan.description}</p>
          <h2>Objetivos comunicativos</h2>
          <ul>
            {plan.objectives.map((v) => (
              <li key={v}>{v}</li>
            ))}
          </ul>
          <h3>Conteúdos gramaticais</h3>
          <p>{plan.grammar.join('; ')}</p>
          <h3>Vocabulário previsto</h3>
          <p>{plan.vocabulary.join(', ')}</p>
          <h3>Pegadinhas para brasileiros</h3>
          <p>{plan.falseFriends.join('; ')}</p>
          <h3>Competências</h3>
          <p>{plan.skills.join(', ')}</p>
          <h3>Critérios de aprendizagem</h3>
          <ul>
            {plan.criteria.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p>Duração planejada: 90 minutos. Esta aula ainda não possui atividades liberadas.</p>
        </div>
      </>
    );
  const navigate = (next: number) => {
    void repository.section(id, next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  async function addWord(v: (typeof content.vocabulary)[number]) {
    const wordId = `${id}:word:${v.es}`;
    if (!(await db.words.get(wordId)))
      await db.words.put({
        id: wordId,
        ...v,
        lessonId: id,
        favorite: false,
        level: 0,
        due: localDate(),
        learned: false,
      });
    setMessage(`“${v.es}” está no seu vocabulário.`);
  }
  async function selection() {
    const text = window.getSelection()?.toString().trim();
    if (!text) {
      setMessage('Selecione uma palavra ou expressão no texto antes de adicionar.');
      return;
    }
    const v = content.vocabulary.find((v) => v.es.toLowerCase() === text.toLowerCase());
    if (v) await addWord(v);
    else {
      const note = await db.notes.get(`${id}:Vocabulário`);
      await repository.saveNote(id, 'Vocabulário', `${note?.text ?? ''}\n- ${text}`.trim());
      setMessage('Seleção adicionada à aba Vocabulário do caderno para você completar a tradução.');
    }
  }
  return (
    <>
      <div className="lesson-page-header">
        <Link href="/curso" className="button button-ghost">
          <ArrowLeft size={15} /> Meu curso
        </Link>
        <div className="eyebrow">
          MÓDULO 01 · AULA {String(plan.number).padStart(2, '0')} · 90 MINUTOS
        </div>
        <h1 lang="es">{plan.title}</h1>
        <div className="row spread">
          <span className="muted">{plan.translation}</span>
          <Button variant="secondary" onClick={() => setDrawer(true)}>
            <NotebookPen size={16} /> Meu caderno
          </Button>
        </div>
        <StudyTimer lessonId={id} />
        <ProgressBar value={((section + 1) / 8) * 100} />
      </div>
      <div className="lesson-layout">
        <aside className="lesson-index" aria-label="Etapas da aula">
          {sectionNames.map((name, i) => (
            <button
              key={name}
              className={section === i ? 'active' : ''}
              aria-current={section === i ? 'step' : undefined}
              onClick={() => navigate(i)}
            >
              <span>{String(i + 1).padStart(2, '0')}</span>
              {name}
              <small>{sectionMinutes[i]} min</small>
            </button>
          ))}
        </aside>
        <article className="lesson-paper">
          <div className="eyebrow">
            ETAPA {section + 1} DE 8 · {sectionMinutes[section]} MINUTOS PLANEJADOS
          </div>
          {section === 0 && (
            <>
              <h2>Uma nova página começa aqui</h2>
              <p>{content.summary}</p>
              <h3>O que você vai conseguir fazer</h3>
              <ul>
                {plan.objectives.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <div className="compare">
                <h3 style={{ marginTop: 0 }}>Antes de começar…</h3>
                <p>{content.warmup}</p>
              </div>
              <p style={{ marginTop: 20 }}>
                Leia com calma. Os tempos são sugestões; você pode pausar e retomar pela última
                etapa salva.
              </p>
            </>
          )}
          {section === 1 && (
            <>
              <h2>Entender para se expressar</h2>
              {content.blocks.map((b) => (
                <section key={b.title}>
                  <h3>{b.title}</h3>
                  <p>{b.body}</p>
                  {b.examples.map((e) => (
                    <div className="example" key={e}>
                      <SpanishText text={e} />
                    </div>
                  ))}
                </section>
              ))}
              <div className="compare">
                <h3 style={{ marginTop: 0 }}>Um olhar a partir do português</h3>
                <p>{content.comparison}</p>
              </div>
              <h3>Pegadinhas para brasileiros</h3>
              <ul>
                {content.traps.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <h3>Palavras que podem enganar</h3>
              {content.falseFriends.map((f) => (
                <div className="example" key={f.es}>
                  <SpanishText text={f.es} />
                  <strong> → {f.pt}</strong>
                  <p style={{ fontSize: '.8rem', marginBottom: 0 }}>{f.note}</p>
                </div>
              ))}
              {id === 'lesson-02' && <Alphabet />}
              {id === 'lesson-03' && <NumberTools />}
              <Button
                variant="secondary"
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => void selection()}
              >
                <BookmarkPlus size={15} />
                Adicionar texto selecionado
              </Button>
            </>
          )}
          {section === 2 && (
            <>
              <h2>Palavras para levar com você</h2>
              <div className="recorded-narration">
                <h3>Narração da Sofía</h3>
                <p>Ouça o vocabulário com a voz gravada em espanhol. A reprodução é opcional.</p>
                <audio
                  controls
                  preload="none"
                  aria-label="Narração do vocabulário em espanhol, parte 1"
                  src={`/narration/${id}-words-1.mp3`}
                  onPlay={(event) => pauseNarration(event.currentTarget)}
                />
                <p style={{ marginTop: 12 }}>
                  Continuação do vocabulário e perguntas para praticar:
                </p>
                <audio
                  controls
                  preload="none"
                  aria-label="Narração do vocabulário em espanhol, parte 2"
                  src={`/narration/${id}-words-2.mp3`}
                  onPlay={(event) => pauseNarration(event.currentTarget)}
                />
              </div>
              <p>
                Ouça as palavras e as frases. Use “Adicionar” para começar a revisá-las em
                flashcards.
              </p>
              {content.vocabulary.map((v) => (
                <div key={v.es} className="vocab-item" style={{ marginBottom: 12 }}>
                  <div className="row spread">
                    <SpanishText text={v.es} />
                    <Button variant="ghost" onClick={() => void addWord(v)}>
                      {s.words.some((w) => w.id === `${id}:word:${v.es}`)
                        ? 'Adicionado'
                        : 'Adicionar'}{' '}
                      <BookmarkPlus size={14} />
                    </Button>
                  </div>
                  <p>{v.pt}</p>
                  <SpanishText text={v.example} />
                </div>
              ))}
            </>
          )}
          {section === 3 && (
            <>
              <h2>Conversas que poderiam acontecer</h2>
              <p>
                Ouça a conversa inteira e depois pratique uma das pessoas. Abra a tradução quando
                precisar.
              </p>
              {content.dialogues.map((d) => (
                <section className="dialogue" key={d.id}>
                  <h3>{d.title}</h3>
                  {recordedClip(d.lines.map((l) => l.es).join(' ')) && (
                    <span className="tag">Narração gravada · Sofía</span>
                  )}
                  <Button
                    variant="secondary"
                    onClick={() => speak(d.lines.map((l) => l.es).join(' '))}
                  >
                    Ouvir diálogo completo
                  </Button>
                  {d.lines.map((l, i) => (
                    <div key={i} className="dialogue-line">
                      <strong>{l.speaker}</strong>
                      <div>
                        <SpanishText text={l.es} />
                        <details>
                          <summary>Tradução</summary>
                          {l.pt}
                        </details>
                      </div>
                    </div>
                  ))}
                </section>
              ))}
            </>
          )}
          {section === 4 && <ExerciseSet lessonId={id} exercises={content.exercises} />}
          {section === 5 && (
            <>
              <h2>Agora, a sua voz</h2>
              <p>{content.finalTask}</p>
              <p>Perguntas para experimentar:</p>
              {content.conversation.map((q) => (
                <div className="example" key={q}>
                  <SpanishText text={q} />
                </div>
              ))}
              <Tutor lessonId={id} compact />
            </>
          )}
          {section === 6 && (
            <>
              <h2>O que fica desta aula</h2>
              <ul>
                {content.recap.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <h3>Como você se sente?</h3>
              <p>
                Marque o que já consegue fazer. Esta autoavaliação não atribui uma nota de
                proficiência.
              </p>
              {content.selfAssessment.map((x, i) => (
                <label className="check-label" key={x} style={{ margin: '14px 0' }}>
                  <input
                    type="checkbox"
                    checked={progress?.selfAssessment?.[String(i)] ?? false}
                    onChange={async (e) => {
                      const old = await db.progress.get(id);
                      await db.progress.put({
                        ...old,
                        id,
                        section,
                        completed: old?.completed ?? false,
                        selfAssessment: { ...old?.selfAssessment, [i]: e.target.checked },
                      });
                    }}
                  />
                  {x}
                </label>
              ))}
              <div className="notice">
                Sua primeira tentativa:{' '}
                {s.stats.first === null ? 'Ainda não avaliada' : `${s.stats.first}% (curso)`}.
                Revise seus erros antes de seguir. A revisão de palavras usa intervalos progressivos
                de 1, 3, 7, 14, 30 e 60 dias.
              </div>
              <Button asChild variant="secondary">
                <Link href="/revisao">Abrir revisão programada</Link>
              </Button>
            </>
          )}
          {section === 7 && (
            <>
              <h2>Um registro para o seu futuro eu</h2>
              <div className="compare">
                <h3 style={{ marginTop: 0 }}>Sua tarefa de casa</h3>
                <p>{content.homework}</p>
              </div>
              <Notebook lessonId={id} compact />
              <Button onClick={() => void repository.complete(id, s.schedule[id])}>
                <Check size={16} />
                {progress?.completed ? 'Desfazer conclusão' : 'Concluir esta aula'}
              </Button>
              {progress?.completed && (
                <p role="status" style={{ marginTop: 15 }}>
                  ¡Enhorabuena! Aula concluída. Seus exercícios e anotações continuam disponíveis.
                </p>
              )}
            </>
          )}
          {message && (
            <p className="notice" role="status">
              {message}
            </p>
          )}
          <div className="lesson-bottom">
            <Button
              variant="secondary"
              disabled={section === 0}
              onClick={() => navigate(section - 1)}
            >
              <ArrowLeft size={15} /> Anterior
            </Button>
            {section < 7 && (
              <Button onClick={() => navigate(section + 1)}>
                Próxima etapa <ArrowRight size={15} />
              </Button>
            )}
          </div>
        </article>
      </div>
      {drawer && (
        <>
          <button
            className="drawer-scrim"
            aria-label="Fechar caderno"
            onClick={() => setDrawer(false)}
          />
          <aside
            ref={drawerRef}
            className="note-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Caderno da aula"
          >
            <div className="row spread">
              <h2>Caderno da aula</h2>
              <button
                className="icon-button"
                autoFocus
                onClick={() => setDrawer(false)}
                aria-label="Fechar caderno"
              >
                <X size={20} />
              </button>
            </div>
            <Notebook lessonId={id} compact />
          </aside>
        </>
      )}
    </>
  );
}
function StudyTimer({ lessonId }: { lessonId: string }) {
  const [active, setActive] = useState(false),
    [seconds, setSeconds] = useState(0),
    pending = useRef(0),
    lastAction = useRef(0);
  useEffect(() => {
    lastAction.current = Date.now();
    const touch = () => {
      lastAction.current = Date.now();
    };
    window.addEventListener('pointerdown', touch);
    window.addEventListener('keydown', touch);
    window.addEventListener('scroll', touch);
    return () => {
      window.removeEventListener('pointerdown', touch);
      window.removeEventListener('keydown', touch);
      window.removeEventListener('scroll', touch);
    };
  }, []);
  useEffect(() => {
    if (!active) return;
    let last = Date.now();
    const flush = () => {
      if (pending.current) {
        const amount = pending.current;
        pending.current = 0;
        void db.sessions.add({
          id: crypto.randomUUID(),
          lessonId,
          seconds: amount,
          date: localDate(),
        });
      }
    };
    const timer = setInterval(() => {
      const now = Date.now();
      if (document.visibilityState === 'visible' && now - lastAction.current < 90000) {
        const delta = Math.min(2, Math.floor((now - last) / 1000));
        pending.current += delta;
        setSeconds((s) => s + delta);
      }
      last = now;
      if (pending.current >= 10) flush();
    }, 1000);
    const visibility = () => {
      flush();
      last = Date.now();
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', visibility);
      flush();
    };
  }, [active, lessonId]);
  return (
    <div className="timer">
      <span>Seu tempo de prática</span>
      <strong>
        {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
      </strong>
      <button onClick={() => setActive(!active)}>
        {active ? 'Pausar' : seconds ? 'Continuar' : 'Iniciar'}
      </button>
      <button
        onClick={() => {
          setActive(false);
          setSeconds(0);
        }}
      >
        Finalizar
      </button>
      <p style={{ fontSize: '.6rem', marginTop: 7 }}>
        Pausa em segundo plano e após 90s sem interação.
      </p>
    </div>
  );
}
