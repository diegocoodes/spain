'use client';
import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Mic, Send, MessageCircle } from 'lucide-react';
import { db } from '@/lib/database';
import { useStudy } from '@/hooks/use-study';
import { lessons } from '@/content/lessons';
import { course } from '@/content/course';
import { guidedQuestions, guidedReply, tutorReplySchema } from '@/lib/tutor';
import { Button } from './ui/button';
import { SpanishText } from './audio';
import { Keyboard } from './keyboard';
type RecognitionResult = {
  results: { [index: number]: { [index: number]: { transcript: string } } };
};
type Recognition = {
  lang: string;
  onresult: ((e: RecognitionResult) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
export function Tutor({
  lessonId = 'lesson-01',
  compact = false,
}: {
  lessonId?: string;
  compact?: boolean;
}) {
  const s = useStudy(),
    [lesson, setLesson] = useState(lessonId),
    [mode, setMode] = useState('guided'),
    [text, setText] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [suggestions, setSuggestions] = useState<string[]>([]),
    [listening, setListening] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null),
    recognition = useRef<Recognition | null>(null);
  const conversation = `tutor:${lesson}`;
  const messages =
    useLiveQuery(
      () => db.messages.where('conversation').equals(conversation).sortBy('createdAt'),
      [conversation],
    ) ?? [];
  const step = messages.filter(
    (m) => m.role === 'assistant' && m.text.startsWith('¡Gracias!'),
  ).length;
  const initial = guidedQuestions(lesson)[step % 3];
  useEffect(() => () => recognition.current?.stop(), []);
  async function send(value = text) {
    if (!value.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      const now = new Date().toISOString();
      await db.messages.add({
        id: crypto.randomUUID(),
        conversation,
        role: 'user',
        text: value,
        createdAt: now,
      });
      setText('');
      let reply;
      if (mode === 'ai') {
        const response = await fetch('/api/tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lessonId: lesson,
            messages: [
              ...messages.map((m) => ({ role: m.role, content: m.text })),
              { role: 'user', content: value },
            ].slice(-16),
            completed: s.progress.filter((p) => p.completed).map((p) => p.id),
            errors: s.stats.errors.slice(0, 6).map((a) => a.exerciseId),
          }),
        });
        if (!response.ok) {
          const body = await response.json();
          throw new Error(body.error || 'Não foi possível conversar com a IA.');
        }
        reply = tutorReplySchema.parse(await response.json());
      } else reply = guidedReply(value, step, lesson);
      await db.messages.add({
        id: crypto.randomUUID(),
        conversation,
        role: 'assistant',
        text: `${reply.message}${reply.correction ? `\nForma sugerida: ${reply.correction}` : ''}${reply.explanation ? `\n${reply.explanation}` : ''}`,
        translation: reply.translation,
        createdAt: new Date().toISOString(),
      });
      setSuggestions(reply.suggestions);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível enviar.');
    } finally {
      setBusy(false);
    }
  }
  function microphone() {
    const ctor =
      (
        window as unknown as {
          SpeechRecognition?: new () => Recognition;
          webkitSpeechRecognition?: new () => Recognition;
        }
      ).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => Recognition })
        .webkitSpeechRecognition;
    if (!ctor) {
      setError('Reconhecimento de voz indisponível. Você pode digitar normalmente.');
      return;
    }
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const r = new ctor();
    recognition.current = r;
    r.lang = 'es-MX';
    r.onresult = (e) => {
      setText(e.results[0][0].transcript);
      setListening(false);
    };
    r.onerror = () => {
      setError('Não foi possível reconhecer. Verifique o microfone ou digite sua resposta.');
      setListening(false);
    };
    r.onend = () => setListening(false);
    r.start();
    setListening(true);
  }
  return (
    <>
      {!compact && (
        <div className="page-title">
          <div className="eyebrow">UM ESPAÇO SEGURO PARA TENTAR</div>
          <h1>Vamos conversar com Sofía?</h1>
          <p>
            Uma pergunta por vez, com espaço para pensar. No modo guiado, praticamos respostas
            previstas. A IA opcional oferece uma conversa mais livre.
          </p>
        </div>
      )}
      <section className="panel">
        <div className="row spread">
          <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <MessageCircle size={23} /> Sofía
          </h2>
          <span className="tag">
            {mode === 'guided' ? 'Conversa guiada local' : 'IA · conexão necessária'}
          </span>
        </div>
        <div className="form-grid" style={{ marginTop: 20 }}>
          <label>
            Praticar aula
            <select
              value={lesson}
              onChange={(e) => {
                setLesson(e.target.value);
                setSuggestions([]);
              }}
            >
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
            Modo de conversa
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="guided">Guiado · gratuito e offline</option>
              <option value="ai">IA · requer chave no servidor</option>
            </select>
          </label>
        </div>
        <div className="tutor-bubble">
          <small>SOFÍA</small>
          <SpanishText text={`¡Hola! ${guidedQuestions(lesson)[0][0]}`} />
          <details>
            <summary>Tradução</summary>Olá! {guidedQuestions(lesson)[0][1]}
          </details>
        </div>
        <div aria-live="polite" aria-busy={busy}>
          {messages.map((m) => (
            <div key={m.id} className={`tutor-bubble ${m.role === 'user' ? 'user' : ''}`}>
              <small>{m.role === 'user' ? s.settings.name.toUpperCase() : 'SOFÍA'}</small>
              {m.role === 'assistant' ? (
                <>
                  {m.text.split('\n').map((line, i) =>
                    i === 0 ? (
                      <SpanishText text={line} key={i} />
                    ) : (
                      <p key={i} style={{ fontSize: '.8rem', marginTop: 8 }}>
                        {line}
                      </p>
                    ),
                  )}
                </>
              ) : (
                <span lang="es">{m.text}</span>
              )}
              {m.translation && (
                <details>
                  <summary>Tradução</summary>
                  {m.translation}
                </details>
              )}
            </div>
          ))}
        </div>
        {error && (
          <p role="alert" className="error-message">
            {error} {mode === 'ai' && 'Você pode selecionar o modo guiado para continuar.'}
          </p>
        )}
        <div className="suggestions row">
          {(suggestions.length ? suggestions : [initial[2], 'Necesito ayuda.']).map((v) => (
            <button key={v} disabled={busy} onClick={() => void send(v)} lang="es">
              {v}
            </button>
          ))}
        </div>
        <form
          className="chat-form"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <label style={{ flex: 1 }}>
            Sua mensagem
            <textarea
              ref={ref}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Escreva sua resposta em espanhol…"
              maxLength={2000}
            />
          </label>
          <Button disabled={busy || !text.trim()} type="submit">
            <Send size={16} />
            {busy ? 'Enviando…' : 'Enviar'}
          </Button>
        </form>
        <Keyboard target={ref} onChange={setText} />
        <div className="row">
          <Button variant="secondary" onClick={microphone}>
            <Mic size={16} />
            {listening ? 'Parar microfone' : 'Falar em espanhol'}
          </Button>
          <Button variant="ghost" onClick={() => void send('Necesito ayuda.')}>
            Pedir ajuda
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              if (window.confirm('Iniciar nova conversa? O histórico desta aula será apagado.'))
                void db.messages.where('conversation').equals(conversation).delete();
            }}
          >
            Nova conversa
          </Button>
        </div>
        <p className="muted" style={{ fontSize: '.7rem', marginTop: 13 }}>
          O navegador pode usar serviços externos para reconhecer voz. A transcrição pode ser
          editada antes do envio e não avalia sua pronúncia. No modo guiado, respostas válidas fora
          dos padrões podem não ser reconhecidas.
        </p>
      </section>
    </>
  );
}
