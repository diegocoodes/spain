'use client';
import { addDays, format, parseISO, startOfWeek } from 'date-fns';
import { useStudy } from '@/hooks/use-study';
import { lessons } from '@/content/lessons';
import { modules, course } from '@/content/course';
import { localDate } from '@/lib/study';
import { ProgressBar } from './home';
import { levelFromXP } from '@/lib/gamification';
import { textPractice } from '@/content/text-practice';
export function Progress() {
  const s = useStudy(),
    stats = s.stats;
  const latest = new Map<string, (typeof s.attempts)[number]>();
  s.attempts.forEach((a) => latest.set(a.exerciseId, a));
  const original = Object.values(lessons).flatMap((l) => l.exercises);
  const all = [...original, ...original.map(textPractice)];
  const skills = ['leitura', 'escrita', 'audição', 'vocabulário', 'gramática', 'conversação'];
  const week = startOfWeek(new Date(), { weekStartsOn: 1 }),
    minutesWeek = s.sessions
      .filter((x) => x.date >= localDate(week))
      .reduce((a, x) => a + x.seconds / 60, 0);
  const achievements = [
    ['Primera palabra', s.words.length > 0],
    ['Minha primeira aula', stats.completed > 0],
    ['50 palavras aprendidas', s.words.filter((w) => w.learned).length >= 50],
    ['Primeira conversa', s.messages.some((m) => m.role === 'user')],
    ['100 exercícios realizados', stats.exercises >= 100],
    [
      'Primeiro módulo concluído',
      s.progress.filter((p) => p.completed && course.find((l) => l.id === p.id)?.module === 1)
        .length === 6,
    ],
  ] as const;
  return (
    <>
      <div className="page-title">
        <div className="eyebrow">CADA PASSO CONTA</div>
        <h1>Meu progresso</h1>
        <p>
          Seus números vêm das atividades registradas neste dispositivo. Não são uma certificação de
          proficiência.
        </p>
      </div>
      <div className="stats-strip" style={{ marginBottom: 24 }}>
        {[
          [stats.completed, 'Aulas concluídas'],
          [stats.minutes, 'Minutos estudados'],
          [stats.exercises, 'Exercícios praticados'],
          [stats.xp, 'XP conquistados'],
        ].map(([v, l]) => (
          <div className="stat" key={l}>
            <span className="stat-label">{l}</span>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <section className="panel level-panel">
        <div className="row spread">
          <h2>Nível {levelFromXP(stats.xp).level} de prática</h2>
          <span className="tag">{levelFromXP(stats.xp).current}/100 XP</span>
        </div>
        <ProgressBar value={levelFromXP(stats.xp).current} />
        <p style={{ marginTop: 12 }}>
          A cada 100 XP, você sobe um nível. Faltam {100 - levelFromXP(stats.xp).current} XP para o
          próximo. Os níveis acompanham sua dedicação e não certificam proficiência.
        </p>
      </section>
      <div className="form-grid">
        <section className="panel">
          <h2>Aprender, errar, tentar de novo</h2>
          <div className="skill-row">
            <span>Acertos na primeira tentativa</span>
            <strong>{stats.first === null ? 'Ainda não avaliado' : `${stats.first}%`}</strong>
          </div>
          <div className="skill-row">
            <span>Acertos na última tentativa</span>
            <strong>{stats.latest === null ? 'Ainda não avaliado' : `${stats.latest}%`}</strong>
          </div>
          <p style={{ fontSize: '.78rem', marginTop: 15 }}>
            As tentativas iniciais permanecem no histórico. Refazer não apaga resultados nem
            multiplica pontos por uma mesma resposta.
          </p>
          <h3 style={{ marginTop: 25 }}>Por competência</h3>
          {skills.map((skill) => {
            const attempts = [...latest.values()].filter(
              (a) => all.find((e) => e.id === a.exerciseId)?.skill === skill,
            );
            return (
              <div className="skill-row" key={skill}>
                <span style={{ textTransform: 'capitalize' }}>{skill}</span>
                <strong>
                  {attempts.length
                    ? `${Math.round((attempts.filter((a) => a.correct).length / attempts.length) * 100)}% · ${attempts.length} itens`
                    : 'Ainda não avaliada'}
                </strong>
              </div>
            );
          })}
        </section>
        <section className="panel">
          <h2>Meu ritmo nesta semana</h2>
          <p>
            {Math.floor(minutesWeek)} / {s.settings.weeklyGoal} minutos da sua meta
          </p>
          <ProgressBar value={(minutesWeek / s.settings.weeklyGoal) * 100} />
          <div className="weekly-bars">
            {Array.from({ length: 7 }, (_, i) => {
              const date = localDate(addDays(week, i)),
                minutes = s.sessions
                  .filter((x) => x.date === date)
                  .reduce((a, x) => a + x.seconds / 60, 0);
              return (
                <div className="weekly-bar" key={date}>
                  <span>{Math.floor(minutes)}m</span>
                  <i style={{ height: `${Math.min(100, minutes)}px` }} />
                  <span>{format(parseISO(date), 'dd/MM')}</span>
                </div>
              );
            })}
          </div>
          <h3 style={{ marginTop: 28 }}>Meu caminho pelos módulos</h3>
          {modules.map((m) => {
            const count = s.progress.filter(
              (p) => p.completed && course.find((l) => l.id === p.id)?.module === m.id,
            ).length;
            return (
              <div key={m.id} style={{ marginBottom: 20 }}>
                <p style={{ fontSize: '.8rem', marginBottom: 8 }}>
                  {m.title} · {count}/6
                </p>
                <ProgressBar value={(count / 6) * 100} />
              </div>
            );
          })}
        </section>
      </div>
      <section className="panel">
        <h2>Pequenas conquistas</h2>
        <div className="row">
          {achievements.filter(([, done]) => done).length ? (
            achievements
              .filter(([, done]) => done)
              .map(([name]) => (
                <div className="achievement" key={name}>
                  ✧ {name}
                </div>
              ))
          ) : (
            <p>Suas conquistas aparecerão aqui conforme você pratica.</p>
          )}
        </div>
      </section>
      <section className="panel">
        <h2>Histórico de estudo</h2>
        {s.sessions.length ? (
          s.sessions
            .slice(-20)
            .reverse()
            .map((x) => (
              <div className="skill-row" key={x.id}>
                <span>
                  {x.date} · {course.find((l) => l.id === x.lessonId)?.title}
                </span>
                <span>{x.seconds}s</span>
              </div>
            ))
        ) : (
          <p>
            Nenhuma sessão registrada. Inicie o cronômetro em uma aula para acompanhar o tempo
            efetivamente estudado.
          </p>
        )}
      </section>
    </>
  );
}
