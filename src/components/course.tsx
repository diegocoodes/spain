'use client';
import Link from 'next/link';
import { ArrowRight, Check, Undo2 } from 'lucide-react';
import { course, modules } from '@/content/course';
import { lessons } from '@/content/lessons';
import { useStudy } from '@/hooks/use-study';
import { repository } from '@/lib/database';
import { displayDate } from '@/lib/study';
import { Button } from './ui/button';
export function Course() {
  const s = useStudy();
  return (
    <>
      <div className="page-title">
        <div className="eyebrow">UMA JORNADA FEITA DE PEQUENAS DESCOBERTAS</div>
        <h1>Meu curso de espanhol</h1>
        <p>
          24 encontros de 90 minutos, em quatro módulos. As aulas 01–03 estão completas; as demais
          têm planejamento disponível. A jornada desenvolve competências A1/A2 e não constitui
          certificação de nível.
        </p>
      </div>
      {modules.map((m) => (
        <section className="course-section" id={`modulo-${m.id}`} key={m.id}>
          <div className="row" style={{ marginBottom: 18 }}>
            <span className={`tag ${m.color}`}>MÓDULO 0{m.id}</span>
            <h2 style={{ margin: 0 }} lang="es">
              {m.title}
            </h2>
          </div>
          {course
            .filter((l) => l.module === m.id)
            .map((l) => {
              const progress = s.progress.find((p) => p.id === l.id),
                ready = !!lessons[l.id],
                attempted = new Set(
                  s.attempts.filter((a) => a.lessonId === l.id).map((a) => a.exerciseId),
                ).size;
              return (
                <article className="lesson-card" key={l.id}>
                  <span className="lesson-number">{String(l.number).padStart(2, '0')}</span>
                  <div>
                    <h3 lang="es">{l.title}</h3>
                    <p>
                      {l.translation} · {displayDate(s.schedule[l.id])} · {s.settings.duration} min
                    </p>
                    <p>{l.description}</p>
                    <span
                      className={`tag ${progress?.completed ? 'success' : ready ? '' : 'neutral'}`}
                    >
                      {progress?.completed
                        ? 'Concluída'
                        : !ready
                          ? 'Conteúdo em preparação'
                          : progress
                            ? 'Em andamento'
                            : 'Disponível'}
                    </span>
                    {ready && (
                      <small className="muted" style={{ marginLeft: 10 }}>
                        {attempted}/20 exercícios praticados
                      </small>
                    )}
                    <details>
                      <summary>Planejamento e objetivos</summary>
                      <p>
                        <strong>Objetivos:</strong> {l.objectives.join('; ')}.
                      </p>
                      <p>
                        <strong>Gramática:</strong> {l.grammar.join('; ')}.
                      </p>
                      <p>
                        <strong>Vocabulário:</strong> {l.vocabulary.join(', ')}.
                      </p>
                      <p>
                        <strong>Atenção ao português:</strong> {l.falseFriends.join('; ')}.
                      </p>
                      <p>
                        <strong>Competências:</strong> {l.skills.join(', ')}.
                      </p>
                      <p>
                        <strong>Critérios:</strong> {l.criteria.join('; ')}.
                      </p>
                    </details>
                  </div>
                  <div className="lesson-card-actions">
                    {ready && (
                      <Button asChild>
                        <Link href={`/pratica/${l.id}`}>
                          Praticar <ArrowRight size={14} />
                        </Link>
                      </Button>
                    )}
                    <Button asChild variant="secondary">
                      <Link href={`/aula/${l.id}`}>
                        {ready ? 'Abrir aula' : 'Ver planejamento'}
                        <ArrowRight size={14} />
                      </Link>
                    </Button>
                    {ready && (
                      <Button
                        variant="ghost"
                        onClick={() => void repository.complete(l.id, s.schedule[l.id])}
                      >
                        {progress?.completed ? <Undo2 size={14} /> : <Check size={14} />}{' '}
                        {progress?.completed ? 'Desfazer conclusão' : 'Marcar concluída'}
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
        </section>
      ))}
    </>
  );
}
