'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Star, Plus, RotateCcw } from 'lucide-react';
import { useStudy } from '@/hooks/use-study';
import { db, repository } from '@/lib/database';
import { localDate } from '@/lib/study';
import { course } from '@/content/course';
import { lessons } from '@/content/lessons';
import { Luma } from './luma';
import { Button } from './ui/button';
import { SpanishText } from './audio';
export function Vocabulary() {
  const s = useStudy(),
    [query, setQuery] = useState(''),
    [lesson, setLesson] = useState('all'),
    [module, setModule] = useState('all'),
    [category, setCategory] = useState('all'),
    [favorite, setFavorite] = useState(false),
    [adding, setAdding] = useState(false),
    [notice, setNotice] = useState('');
  const words = s.words.filter(
    (w) =>
      (!query || `${w.es} ${w.pt}`.toLowerCase().includes(query.toLowerCase())) &&
      (lesson === 'all' || w.lessonId === lesson) &&
      (module === 'all' || course.find((l) => l.id === w.lessonId)?.module === +module) &&
      (category === 'all' || w.category === category) &&
      (!favorite || w.favorite),
  );
  return (
    <>
      <div className="page-title">
        <div className="eyebrow">PALAVRAS QUE ABREM PORTAS</div>
        <h1>Meu vocabulário</h1>
        <p>
          Adicione palavras durante as aulas ou crie suas próprias fichas. Aprendida significa que
          você avaliou a palavra como Bom ou Fácil em uma revisão.
        </p>
      </div>
      <div className="panel">
        <div className="form-grid">
          <label>
            Pesquisar
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Palavra ou tradução…"
            />
          </label>
          <label>
            Aula
            <select value={lesson} onChange={(e) => setLesson(e.target.value)}>
              <option value="all">Todas as aulas</option>
              {course
                .filter((l) => lessons[l.id])
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Módulo
            <select value={module} onChange={(e) => setModule(e.target.value)}>
              <option value="all">Todos os módulos</option>
              {[1, 2, 3, 4].map((m) => (
                <option key={m} value={m}>
                  Módulo {m}
                </option>
              ))}
            </select>
          </label>
          <label>
            Categoria
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="all">Todas as categorias</option>
              {[...new Set(s.words.map((w) => w.category))].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="row" style={{ marginTop: 18 }}>
          <label className="check-label">
            <input
              type="checkbox"
              checked={favorite}
              onChange={(e) => setFavorite(e.target.checked)}
            />
            Só favoritas
          </label>
          <Button variant="secondary" onClick={() => setAdding(!adding)}>
            <Plus size={15} />
            Adicionar palavra
          </Button>
          <Button asChild variant="ghost">
            <Link href="/revisao">
              <RotateCcw size={15} />
              Praticar flashcards
            </Link>
          </Button>
        </div>
        {adding && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const es = String(data.get('es')).trim(),
                pt = String(data.get('pt')).trim();
              if (!es || !pt) return;
              await db.words.put({
                id: crypto.randomUUID(),
                es,
                pt,
                example: String(data.get('example') ?? ''),
                category: 'pessoal',
                lessonId: 'general',
                favorite: false,
                level: 0,
                due: localDate(),
                learned: false,
              });
              setAdding(false);
              setNotice('Palavra salva.');
            }}
            className="form-grid"
            style={{ marginTop: 20 }}
          >
            <label>
              Espanhol
              <input name="es" required maxLength={120} />
            </label>
            <label>
              Português
              <input name="pt" required maxLength={200} />
            </label>
            <label className="full">
              Frase de exemplo
              <input name="example" maxLength={400} />
            </label>
            <Button type="submit">Salvar palavra</Button>
          </form>
        )}
      </div>
      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}
      {!words.length ? (
        <div className="panel empty">
          <Luma mood="empty" />
          <h2>Seu vocabulário vai florescer aqui.</h2>
          <p>
            Adicione sua primeira palavra na etapa Vocabulário de uma aula ou crie uma ficha acima.
          </p>
          <Button asChild variant="secondary">
            <Link href="/aula/lesson-01">Abrir primeira aula</Link>
          </Button>
        </div>
      ) : (
        <div className="word-list">
          {words.map((w) => (
            <article className="vocab-item" key={w.id}>
              <h3>
                <SpanishText text={w.es} />
                <button
                  className="icon-button"
                  aria-label={`${w.favorite ? 'Remover' : 'Adicionar'} ${w.es} ${w.favorite ? 'dos' : 'aos'} favoritos`}
                  aria-pressed={w.favorite}
                  onClick={() => void db.words.update(w.id, { favorite: !w.favorite })}
                >
                  <Star size={17} fill={w.favorite ? '#bda159' : 'none'} />
                </button>
              </h3>
              <p>{w.pt}</p>
              {w.example && <SpanishText text={w.example} />}
              <div className="row spread" style={{ marginTop: 10 }}>
                <small className="muted">
                  {w.category} · {w.learned ? 'Aprendida' : 'Em aprendizado'}
                </small>
                <small>Revisar: {w.due.split('-').reverse().join('/')}</small>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
export function Review() {
  const s = useStudy(),
    [reveal, setReveal] = useState(false),
    [audio, setAudio] = useState(false),
    [notice, setNotice] = useState('');
  const due = s.words.filter((w) => w.due <= localDate()),
    word = due[0];
  return (
    <>
      <div className="page-title">
        <div className="eyebrow">RELEMBRAR TAMBÉM É APRENDER</div>
        <h1>Uma pequena revisão</h1>
        <p>
          Palavras retornam conforme suas respostas. Errei: amanhã; Difícil: recua um intervalo;
          Bom: avança um; Fácil: avança dois. Intervalos: 1, 3, 7, 14, 30 e 60 dias.
        </p>
      </div>
      <div className="panel">
        <div className="row spread">
          <h2 style={{ margin: 0 }}>{due.length} palavras para hoje</h2>
          <label className="check-label">
            <input type="checkbox" checked={audio} onChange={(e) => setAudio(e.target.checked)} />
            Praticar por áudio
          </label>
        </div>
        {word ? (
          <div className="flashcard">
            <p className="eyebrow">PENSE NA TRADUÇÃO ANTES DE VIRAR</p>
            <h2>
              {audio ? <SpanishText text={word.es} hidden /> : <SpanishText text={word.es} />}
            </h2>
            {reveal ? (
              <>
                <p>{word.pt}</p>
                {word.example && <SpanishText text={word.example} />}
                <div className="row" style={{ justifyContent: 'center', marginTop: 24 }}>
                  {['Errei', 'Difícil', 'Bom', 'Fácil'].map((r, i) => (
                    <Button
                      key={r}
                      variant={i === 2 ? 'primary' : 'secondary'}
                      onClick={async () => {
                        await repository.review(word.id, i);
                        setReveal(false);
                        setNotice(`“${word.es}” revisada. Próxima palavra!`);
                      }}
                    >
                      {r}
                    </Button>
                  ))}
                </div>
              </>
            ) : (
              <Button variant="secondary" onClick={() => setReveal(true)}>
                Mostrar tradução
              </Button>
            )}
          </div>
        ) : (
          <div className="empty">
            <Luma mood="review" />
            <h2>Sem palavras pendentes por aqui.</h2>
            <p>Você pode adicionar palavras nas aulas. Volte na próxima data de revisão.</p>
            <Button asChild variant="secondary">
              <Link href="/vocabulario">Meu vocabulário</Link>
            </Button>
          </div>
        )}
        {notice && (
          <p role="status" className="notice">
            {notice}
          </p>
        )}
      </div>
      <section className="panel">
        <h2>Aprender com os erros</h2>
        {s.stats.errors.length ? (
          <ul>
            {s.stats.errors.map((a) => (
              <li key={a.id}>
                <Link
                  className="button button-ghost"
                  href={`/aula/${a.lessonId}`}
                  onClick={() => void repository.section(a.lessonId, 4)}
                >
                  {course.find((l) => l.id === a.lessonId)?.title} · exercício{' '}
                  {a.exerciseId.split('-ex-')[1]} →
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>Nenhum erro registrado. Seus próximos pontos de revisão aparecerão aqui.</p>
        )}
      </section>
    </>
  );
}
