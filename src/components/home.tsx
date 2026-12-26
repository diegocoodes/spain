'use client';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock3,
  Flame,
  Headphones,
  NotebookPen,
  Sprout,
  Check,
  Sparkles,
  MessageCircle,
} from 'lucide-react';
import { format, addDays, startOfWeek, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'motion/react';
import { useStudy } from '@/hooks/use-study';
import { course, modules } from '@/content/course';
import { lessons } from '@/content/lessons';
import { repository } from '@/lib/database';
import { displayDate, localDate } from '@/lib/study';
import { Luma } from './luma';
import { SpanishText } from './audio';
import { Button } from './ui/button';
export function Home() {
  const s = useStudy();
  const next =
    course.find((l) => lessons[l.id] && !s.progress.find((p) => p.id === l.id)?.completed) ??
    course[0];
  const completed = s.stats.completed;
  const note = s.notes.find((n) => n.id === 'general:Anotações');
  const week = startOfWeek(parseISO(s.settings.start), { weekStartsOn: 1 });
  const due = s.words.filter((w) => w.due <= localDate()).length;
  const studiedDays = new Set(s.sessions.filter((x) => x.seconds > 0).map((x) => x.date));
  let streak = 0;
  for (let d = 0; d < 366; d++) {
    const date = localDate(addDays(new Date(), -d));
    if (studiedDays.has(date)) streak++;
    else if (s.settings.days.includes(parseISO(date).getDay()) && d > 0) break;
  }
  return (
    <>
      <div className="welcome-heading">
        <div>
          <div className="eyebrow">SEU ESPANHOL, UMA PÁGINA DE CADA VEZ</div>
          <h1 lang="es">
            ¡Hola, {s.settings.name}!{' '}
            <span className="wave" aria-label="Olá">
              ☀
            </span>
          </h1>
          <p lang="es">
            ¿Lista para aprender algo nuevo?{' '}
            <small lang="pt-BR">Pronta para aprender algo novo?</small>
          </p>
        </div>
        <span className="today-pill">
          <CalendarDays size={15} /> Começamos em {displayDate(s.settings.start)}
        </span>
      </div>
      <div className="home-grid">
        <div className="home-main">
          <motion.section
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="hero-note"
          >
            <div className="hero-copy">
              <div className="eyebrow">
                <BookOpen size={12} /> MÓDULO 01 · MIS PRIMEROS PASOS
              </div>
              <h2 lang="es">{next.title}</h2>
              <p>Seu próximo passo: {next.translation.toLocaleLowerCase('pt-BR')}.</p>
              <div className="hero-meta">
                <span>
                  <CalendarDays size={13} />
                  {displayDate(s.schedule[next.id])}
                </span>
                <span>
                  <Clock3 size={13} />5 perguntas por rodada
                </span>
              </div>
              <Button asChild>
                <Link href={`/pratica/${next.id}`}>
                  {s.practice.some((p) => p.lessonId === next.id && !p.completedAt)
                    ? 'Continuar rodada'
                    : 'Começar uma rodada'}{' '}
                  <ArrowRight size={16} />
                </Link>
              </Button>
            </div>
            <div className="hero-art">
              <span className="handwritten">¡Vamos juntos!</span>
              <span className="hero-star">✦</span>
              <Luma />
            </div>
          </motion.section>
          <section className="stats-strip" aria-label="Seu progresso real">
            <Stat
              icon={<BookOpen size={14} />}
              label="Aulas concluídas"
              value={completed}
              suffix="/ 24"
              caption="Cada aula, uma conquista"
            />
            <Stat
              icon={<Clock3 size={14} />}
              label="Tempo de estudo"
              value={Math.floor(s.stats.minutes / 60)}
              suffix="h"
              caption={`${s.stats.minutes % 60} min de prática registrada`}
            />
            <Stat
              icon={<Sprout size={14} />}
              label="Palavras aprendidas"
              value={s.words.filter((w) => w.learned).length}
              caption="Seu vocabulário crescendo"
            />
            <Stat
              icon={<Flame size={14} />}
              label="Sequência de estudos"
              value={streak}
              suffix={streak === 1 ? 'dia' : 'dias'}
              caption="No seu próprio ritmo"
            />
          </section>
          <section>
            <div className="section-header">
              <div>
                <h2>Seu caminho no espanhol</h2>
                <p>24 aulas. Muitas possibilidades de se conectar.</p>
              </div>
              <Link href="/curso">
                Ver plano <ArrowRight size={13} />
              </Link>
            </div>
            <div className="module-list">
              {modules.map((m) => {
                const done = s.progress.filter(
                  (p) => p.completed && course.find((l) => l.id === p.id)?.module === m.id,
                ).length;
                return (
                  <Link className="module-row" href={`/curso#modulo-${m.id}`} key={m.id}>
                    <span className={`module-icon ${m.color}`}>
                      <BookOpen size={23} />
                      <small>0{m.id}</small>
                    </span>
                    <div className="module-details">
                      <div className="eyebrow">
                        MÓDULO 0{m.id} · AULAS {String((m.id - 1) * 6 + 1).padStart(2, '0')}–
                        {String(m.id * 6).padStart(2, '0')}
                      </div>
                      <h3 lang="es">{m.title}</h3>
                      <p>{m.translation}</p>
                    </div>
                    <div className="module-count">
                      {done}/6 concluídas
                      <ProgressBar value={(done / 6) * 100} />
                    </div>
                    <ArrowRight size={15} />
                  </Link>
                );
              })}
            </div>
          </section>
          <div className="quick-grid">
            <section className="quick-note">
              <h3>
                <Headphones size={18} /> Um pouquinho de revisão
              </h3>
              <p>
                {due
                  ? `${due} palavras estão esperando uma nova visita.`
                  : 'O que você aprende merece ser lembrado. Sem pressa.'}
              </p>
              <Link href="/revisao">
                {due ? 'Revisar agora' : 'Conhecer os flashcards'} <span aria-hidden>→</span>
              </Link>
            </section>
            <section className="quick-note">
              <h3>
                <MessageCircle size={18} /> ¿Hablamos un poquito?
              </h3>
              <p>A Sofía ajuda você a dar os primeiros passos numa conversa.</p>
              <Link href="/professora">
                Conversar com Sofía <span aria-hidden>→</span>
              </Link>
            </section>
          </div>
        </div>
        <aside className="home-aside">
          <section className="week-card">
            <div className="week-title">
              Sua primeira semana <span>{format(week, 'MMM yyyy', { locale: ptBR })}</span>
            </div>
            <div className="weekdays">
              {Array.from({ length: 7 }, (_, i) => {
                const d = addDays(week, i),
                  date = localDate(d),
                  scheduled = Object.values(s.schedule).includes(date);
                return (
                  <div key={i} className={`weekday ${scheduled ? 'scheduled' : ''}`}>
                    <span>{['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'][i]}</span>
                    <strong>{d.getDate()}</strong>
                  </div>
                );
              })}
            </div>
            <div className="week-key">
              <i /> Dias de aula <span style={{ marginLeft: 'auto' }}>90 min / aula</span>
            </div>
            <Link href="/calendario">
              Abrir meu calendário <ArrowRight size={12} />
            </Link>
          </section>
          <section className="phrase-card">
            <div className="tape" />
            <div className="eyebrow">UNA FRASE PARA HOY</div>
            <blockquote lang="es">
              “Poco a poco,
              <br />
              se llega lejos.”
            </blockquote>
            <p>De pouco em pouco, se vai longe.</p>
            <div className="phrase-bottom">
              <span>Ouça e experimente falar</span>
              <SpanishText text="Poco a poco, se llega lejos." hidden />
            </div>
          </section>
          <section className="notebook-card">
            <h3>
              <NotebookPen size={17} /> Ideias soltas, novas palavras…
            </h3>
            <textarea
              disabled={!s.ready}
              aria-label="Anotações gerais"
              placeholder="Este espacinho é seu. O que você quer lembrar hoje?"
              value={note?.text ?? ''}
              onChange={(e) => void repository.saveNote('general', 'Anotações', e.target.value)}
            />
            <span className="saved">
              <Check size={12} />
              {note ? 'Salvo automaticamente neste dispositivo' : 'Suas notas ficam salvas aqui'}
            </span>
          </section>
          <p className="home-footnote">
            <Sparkles size={14} style={{ display: 'inline', marginRight: 5 }} /> Não precisa ser
            perfeito.
            <br />
            <span className="handwritten">Só precisa começar.</span>
          </p>
        </aside>
      </div>
    </>
  );
}
function Stat({
  icon,
  label,
  value,
  suffix,
  caption,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  suffix?: string;
  caption: string;
}) {
  return (
    <div className="stat">
      <span className="stat-label">
        {icon}
        {label}
      </span>
      <strong>{value}</strong>
      {suffix && <small>{suffix}</small>}
      <span className="stat-caption">{caption}</span>
    </div>
  );
}
export function ProgressBar({ value }: { value: number }) {
  return (
    <div
      className="progress-line"
      role="progressbar"
      aria-label="Progresso"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}
