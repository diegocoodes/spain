'use client';
import Link from 'next/link';
import { useState } from 'react';
import { addDays, addMonths, format, parseISO, startOfMonth, startOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, ArrowRight, Download, CalendarDays } from 'lucide-react';
import { course } from '@/content/course';
import { useStudy } from '@/hooks/use-study';
import { db, repository } from '@/lib/database';
import { calendarICS, displayDate, download, localDate } from '@/lib/study';
import { Button } from './ui/button';
const formSchema = z
  .object({
    start: z.string().min(1),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    duration: z.coerce.number().min(10).max(240),
    vacationStart: z.string(),
    vacationEnd: z.string(),
    pauses: z.string(),
  })
  .refine((v) => !v.vacationStart || !v.vacationEnd || v.vacationStart <= v.vacationEnd, {
    message: 'O fim das férias deve ser posterior ao início.',
  });
export function Calendar() {
  const s = useStudy(),
    [view, setView] = useState('month'),
    [month, setMonth] = useState('2026-12-01'),
    [editing, setEditing] = useState(false),
    [days, setDays] = useState<number[] | null>(null),
    [notice, setNotice] = useState('');
  const form = useForm<z.input<typeof formSchema>, unknown, z.output<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      start: s.settings.start,
      time: s.settings.time,
      duration: s.settings.duration,
      vacationStart: s.settings.vacationStart,
      vacationEnd: s.settings.vacationEnd,
      pauses: s.settings.pauses.join(', '),
    },
  });
  const start =
    view === 'week'
      ? startOfWeek(parseISO(month), { weekStartsOn: 1 })
      : startOfWeek(startOfMonth(parseISO(month)), { weekStartsOn: 1 });
  return (
    <>
      <div className="page-title">
        <div className="eyebrow">CRIE ESPAÇO PARA APRENDER</div>
        <h1>Meu calendário de estudos</h1>
        <p>
          Terças e quintas, um encontro com o seu espanhol. Ajuste os dias quando precisar. Aulas
          atrasadas permanecem nas datas escolhidas até você reagendá-las.
        </p>
      </div>
      <div className="panel">
        <div className="row spread">
          <div>
            <h2 style={{ marginBottom: 6 }}>Seu ritmo, suas possibilidades</h2>
            <p style={{ fontSize: '.8rem', margin: 0 }}>
              {s.settings.days
                .map(
                  (d) => ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][d],
                )
                .join(' e ')}{' '}
              · {s.settings.time} · {s.settings.duration} min · America/Recife
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              form.reset({ ...s.settings, pauses: s.settings.pauses.join(', ') });
              setDays([...s.settings.days]);
              setEditing(!editing);
            }}
          >
            Editar cronograma
          </Button>
        </div>
        {editing && (
          <form
            style={{ marginTop: 22 }}
            onSubmit={form.handleSubmit(async (values) => {
              if (!days?.length) {
                setNotice('Selecione ao menos um dia de estudo.');
                return;
              }
              const pauses = values.pauses
                .split(',')
                .map((x) => x.trim())
                .filter(Boolean);
              if (pauses.some((d) => !/^\d{4}-\d{2}-\d{2}$/.test(d))) {
                setNotice('As pausas devem usar AAAA-MM-DD, separadas por vírgula.');
                return;
              }
              await repository.savePreferences({ ...s.settings, ...values, days, pauses });
              setEditing(false);
              setNotice(
                'Cronograma atualizado. Histórico, conclusões e datas individuais foram preservados.',
              );
            })}
          >
            <div className="form-grid">
              <label>
                Data de início
                <input type="date" min="2020-01-01" max="2090-01-01" {...form.register('start')} />
              </label>
              <label>
                Horário
                <input type="time" {...form.register('time')} />
              </label>
              <label>
                Duração por encontro (minutos)
                <input type="number" {...form.register('duration')} />
              </label>
              <div>
                <span style={{ fontSize: '.8rem', fontWeight: 800 }}>
                  Dias de estudo ({days?.length ?? 0} aulas por semana)
                </span>
                <div className="row">
                  {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((label, d) => (
                    <label className="check-label" key={d}>
                      <input
                        type="checkbox"
                        checked={days?.includes(d) ?? false}
                        onChange={() =>
                          setDays(
                            days?.includes(d) ? days.filter((x) => x !== d) : [...(days ?? []), d],
                          )
                        }
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
              <label>
                Férias: início
                <input type="date" {...form.register('vacationStart')} />
              </label>
              <label>
                Férias: fim
                <input type="date" {...form.register('vacationEnd')} />
              </label>
              <label className="full">
                Dias de pausa (AAAA-MM-DD, separados por vírgula)
                <input placeholder="2027-01-05, 2027-01-07" {...form.register('pauses')} />
              </label>
            </div>
            {Object.values(form.formState.errors).map((e, i) => (
              <p key={i} className="error-message">
                {e.message}
              </p>
            ))}
            <div className="row" style={{ marginTop: 18 }}>
              <Button type="submit">Salvar cronograma</Button>
              <Button variant="ghost" type="button" onClick={() => setEditing(false)}>
                Cancelar
              </Button>
            </div>
          </form>
        )}
      </div>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <div className="panel">
        <div className="row spread" style={{ marginBottom: 20 }}>
          <div className="row">
            <Button
              variant="secondary"
              aria-label="Período anterior"
              onClick={() =>
                setMonth(
                  localDate(
                    view === 'week' ? addDays(parseISO(month), -7) : addMonths(parseISO(month), -1),
                  ),
                )
              }
            >
              <ArrowLeft size={16} />
            </Button>
            <h2 style={{ margin: 0, textTransform: 'capitalize' }}>
              {format(parseISO(month), view === 'week' ? 'dd MMM yyyy' : 'MMMM yyyy', {
                locale: ptBR,
              })}
            </h2>
            <Button
              variant="secondary"
              aria-label="Próximo período"
              onClick={() =>
                setMonth(
                  localDate(
                    view === 'week' ? addDays(parseISO(month), 7) : addMonths(parseISO(month), 1),
                  ),
                )
              }
            >
              <ArrowRight size={16} />
            </Button>
          </div>
          <div
            className="tabs"
            role="tablist"
            aria-label="Visualização do calendário"
            style={{ margin: 0, padding: 0, border: 0 }}
          >
            {[
              ['month', 'Mês'],
              ['week', 'Semana'],
              ['list', 'Lista'],
            ].map(([v, label]) => (
              <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {view === 'list' ? (
          <div className="calendar-list">
            {course.map((l) => (
              <div className="calendar-entry" key={l.id}>
                <span>{displayDate(s.schedule[l.id])}</span>
                <Link href={`/aula/${l.id}`} lang="es">
                  {String(l.number).padStart(2, '0')} · {l.title}
                </Link>
                <input
                  aria-label={`Data da aula ${l.number}`}
                  type="date"
                  value={s.schedule[l.id]}
                  disabled={s.progress.find((p) => p.id === l.id)?.completed}
                  onChange={(e) => {
                    if (e.target.value) void db.dates.put({ id: l.id, date: e.target.value });
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="calendar-grid" role="grid" aria-label="Calendário de aulas">
              {['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'].map((d) => (
                <div
                  className="calendar-cell"
                  style={{ minHeight: 30, fontWeight: 800, textAlign: 'center' }}
                  key={d}
                >
                  {d}
                </div>
              ))}
              {Array.from({ length: view === 'week' ? 7 : 42 }, (_, i) => {
                const date = localDate(addDays(start, i)),
                  list = course.filter((l) => s.schedule[l.id] === date);
                return (
                  <div className="calendar-cell" role="gridcell" key={i}>
                    <span>{parseISO(date).getDate()}</span>
                    {list.map((l) => (
                      <Link href={`/aula/${l.id}`} key={l.id}>
                        {String(l.number).padStart(2, '0')} · {l.title}
                        <br />
                        {s.settings.time}
                      </Link>
                    ))}
                  </div>
                );
              })}
            </div>
            <p className="muted" style={{ fontSize: '.75rem', marginTop: 12 }}>
              Use a visualização Lista para reagendar cada aula. Concluídas mantêm sua data
              histórica.
            </p>
          </>
        )}
        <div className="row" style={{ marginTop: 20 }}>
          <Button
            variant="secondary"
            onClick={() =>
              download(
                'hola-fernanda.ics',
                calendarICS(
                  s.schedule,
                  s.settings,
                  Object.fromEntries(course.map((l) => [l.id, l.title])),
                ),
                'text/calendar',
              )
            }
          >
            <Download size={15} />
            Exportar .ics
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              if (!('Notification' in window)) {
                setNotice('Lembretes não são suportados neste navegador. Use a exportação .ics.');
                return;
              }
              void Notification.requestPermission().then((p) =>
                setNotice(
                  p === 'granted'
                    ? 'Permissão concedida. Para lembretes com o aplicativo fechado, importe o .ics na sua agenda.'
                    : 'Permissão não concedida. Você pode importar o .ics na sua agenda.',
                ),
              );
            }}
          >
            <CalendarDays size={16} />
            Lembretes
          </Button>
        </div>
      </div>
      <div className="notice">
        <strong>Nos dias sem aula:</strong> segunda, 10 minutos de vocabulário; quarta, escuta;
        sexta, conversa com Sofía; sábado, simulação; domingo, revisão leve ou descanso. Essas
        práticas opcionais não alteram as 24 datas principais.
      </div>
    </>
  );
}
