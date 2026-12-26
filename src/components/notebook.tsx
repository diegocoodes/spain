'use client';
import { useRef, useState } from 'react';
import { Bold, List, Highlighter, Download, Printer, Check } from 'lucide-react';
import { useStudy } from '@/hooks/use-study';
import { course } from '@/content/course';
import { repository } from '@/lib/database';
import { download } from '@/lib/study';
import { Button } from './ui/button';
import { Keyboard } from './keyboard';
const tabs = ['Meu resumo', 'Anotações', 'Dúvidas', 'Vocabulário', 'Tarefa de casa'];
export function Notebook({
  lessonId: initial = 'general',
  compact = false,
}: {
  lessonId?: string;
  compact?: boolean;
}) {
  const s = useStudy(),
    [lessonId, setLesson] = useState(initial),
    [tab, setTab] = useState('Anotações'),
    [search, setSearch] = useState(''),
    [error, setError] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);
  const note = s.notes.find((n) => n.id === `${lessonId}:${tab}`);
  const value = note?.text ?? '';
  const save = (text: string, color = note?.color ?? 'yellow') => {
    setError('');
    repository
      .saveNote(lessonId, tab, text, color)
      .catch(() => setError('Falha ao salvar. Exporte o texto antes de sair.'));
  };
  const format = (left: string, right = '') => {
    const t = ref.current;
    if (!t) return;
    const a = t.selectionStart,
      b = t.selectionEnd;
    save(value.slice(0, a) + left + value.slice(a, b) + right + value.slice(b));
    requestAnimationFrame(() => t.focus());
  };
  return (
    <>
      {!compact && (
        <div className="page-title">
          <div className="eyebrow">PENSAR, ESCREVER, DESCOBRIR</div>
          <h1>Meu caderno</h1>
          <p>
            Seu espaço para registrar ideias, dúvidas e pequenas conquistas. Formate em Markdown:
            **negrito**, listas e ==destaques==.
          </p>
        </div>
      )}
      <div className="panel">
        <div className="form-grid">
          <label>
            Aula
            <select value={lessonId} onChange={(e) => setLesson(e.target.value)}>
              <option value="general">Anotações gerais</option>
              {course.map((l) => (
                <option key={l.id} value={l.id}>
                  {String(l.number).padStart(2, '0')} · {l.title}
                </option>
              ))}
            </select>
          </label>
          {!compact && (
            <label>
              Pesquisar nas anotações
              <input
                placeholder="Buscar uma palavra…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
          )}
        </div>
        {search && (
          <div className="notice">
            {s.notes
              .filter((n) => n.text.toLowerCase().includes(search.toLowerCase()))
              .map((n) => (
                <button
                  key={n.id}
                  style={{ display: 'block', padding: 8, textAlign: 'left' }}
                  onClick={() => {
                    setLesson(n.lessonId);
                    setTab(n.tab);
                    setSearch('');
                  }}
                >
                  {n.lessonId} · {n.tab}: {n.text.slice(0, 90)}
                </button>
              ))}
          </div>
        )}
        <div
          className="tabs"
          role="tablist"
          aria-label="Seções do caderno"
          style={{ marginTop: 22 }}
        >
          {tabs.map((t) => (
            <button role="tab" aria-selected={t === tab} key={t} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="row note-toolbar" style={{ marginBottom: 10 }}>
          <button aria-label="Negrito" onClick={() => format('**', '**')}>
            <Bold size={16} />
          </button>
          <button aria-label="Lista" onClick={() => format('\n- ')}>
            <List size={16} />
          </button>
          <button aria-label="Destaque" onClick={() => format('==', '==')}>
            <Highlighter size={16} />
          </button>
          <label className="check-label">
            Cor
            <select
              aria-label="Cor da anotação"
              value={note?.color ?? 'yellow'}
              onChange={(e) => save(value, e.target.value)}
            >
              <option value="yellow">Amarelo</option>
              <option value="pink">Rosa</option>
              <option value="blue">Azul</option>
            </select>
          </label>
        </div>
        <textarea
          ref={ref}
          disabled={!s.ready}
          aria-label={`${tab} da aula`}
          className={`notebook-editor note-${note?.color ?? 'yellow'}`}
          value={value}
          onChange={(e) => save(e.target.value)}
          placeholder="Uma nova página para suas ideias…"
        />
        <Keyboard target={ref} onChange={save} />
        <span className="saved" role="status">
          <Check size={13} />
          {error ||
            (note
              ? `Salvo · ${new Date(note.updatedAt).toLocaleString('pt-BR')}`
              : 'Pronto para suas anotações')}
        </span>
        <details style={{ marginTop: 15 }}>
          <summary>Prévia formatada</summary>
          <div style={{ whiteSpace: 'pre-wrap' }}>
            {value.split('\n').map((line, i) => (
              <div key={i}>
                {line.startsWith('- ') ? '• ' : ''}
                {line
                  .replace(/^- /, '')
                  .split(/(\*\*.*?\*\*|==.*?==)/g)
                  .map((part, j) =>
                    part.startsWith('**') ? (
                      <strong key={j}>{part.slice(2, -2)}</strong>
                    ) : part.startsWith('==') ? (
                      <mark key={j}>{part.slice(2, -2)}</mark>
                    ) : (
                      part
                    ),
                  )}
              </div>
            ))}
          </div>
        </details>
        <div className="row" style={{ marginTop: 18 }}>
          <Button
            variant="secondary"
            onClick={() =>
              download(
                'meu-caderno.md',
                s.notes
                  .map(
                    (n) =>
                      `# ${course.find((l) => l.id === n.lessonId)?.title ?? 'Geral'} — ${n.tab}\n\n${n.text}`,
                  )
                  .join('\n\n---\n\n'),
              )
            }
          >
            <Download size={15} />
            Exportar Markdown
          </Button>
          <Button variant="ghost" onClick={() => window.print()}>
            <Printer size={15} />
            Imprimir / PDF
          </Button>
        </div>
      </div>
    </>
  );
}
