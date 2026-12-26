'use client';
import { useState } from 'react';
import { SpanishText, speak, useDeviceVoiceAvailable } from './audio';
import { recordedSequence } from '@/lib/narration';
import { Button } from './ui/button';
export const alphabet = [
  ['A', 'a', 'a', 'Vogal aberta, sem nasalização.', 'amigo', 'amigo'],
  ['B', 'b', 'be', 'B e V geralmente têm o mesmo som.', 'boca', 'boca'],
  ['C', 'c', 'ce', 'Som de k antes de a/o/u; s antes de e/i no seseo.', 'casa', 'casa'],
  ['D', 'd', 'de', 'Evite acrescentar som de i ao final.', 'día', 'dia'],
  ['E', 'e', 'e', 'Não transforme o e final em i.', 'escuela', 'escola'],
  ['F', 'f', 'efe', 'Som semelhante ao f português.', 'familia', 'família'],
  ['G', 'g', 'ge', 'Ga/go/gu como gato; ge/gi se aproximam de j.', 'gente', 'gente'],
  ['H', 'h', 'hache', 'Letra muda; em ch integra um dígrafo.', 'hola', 'olá'],
  ['I', 'i', 'i', 'Vogal clara e estável.', 'idea', 'ideia'],
  ['J', 'j', 'jota', 'Fricção posterior ou aspirada conforme a região.', 'jardín', 'jardim'],
  ['K', 'k', 'ka', 'Som de k; frequente em empréstimos.', 'kilo', 'quilo'],
  ['L', 'l', 'ele', 'Mantenha o l, sem transformá-lo em u.', 'libro', 'livro'],
  ['M', 'm', 'eme', 'Som de m, sem nasalizar excessivamente a vogal.', 'mesa', 'mesa'],
  ['N', 'n', 'ene', 'Som de n; distingue-se de ñ.', 'nombre', 'nome'],
  ['Ñ', 'ñ', 'eñe', 'Som semelhante a nh.', 'niño', 'menino'],
  ['O', 'o', 'o', 'Não transforme o o final em u.', 'ojo', 'olho'],
  ['P', 'p', 'pe', 'Som semelhante ao p português.', 'padre', 'pai'],
  ['Q', 'q', 'cu', 'Normalmente em que/qui, com u mudo.', 'queso', 'queijo'],
  ['R', 'r', 'erre', 'Forte no início; simples entre vogais.', 'ratón', 'rato/mouse'],
  ['S', 's', 'ese', 'Geralmente s surdo; há variação regional.', 'silla', 'cadeira'],
  ['T', 't', 'te', 'Evite palatalizar como em tia brasileiro.', 'tarde', 'tarde'],
  ['U', 'u', 'u', 'Mudo em que/qui; soa em güe/güi.', 'uva', 'uva'],
  ['V', 'v', 'uve', 'Em geral não contrasta com b.', 'vaso', 'copo'],
  ['W', 'w', 'uve doble', 'Pronúncia varia com a origem da palavra.', 'web', 'web'],
  ['X', 'x', 'equis', 'Geralmente ks; nomes próprios variam.', 'taxi', 'táxi'],
  ['Y', 'y', 'ye', 'Som regional; como conjunção soa i.', 'yo', 'eu'],
  ['Z', 'z', 'zeta', 'Som de s no seseo latino-americano.', 'zapato', 'sapato'],
];
export function Alphabet() {
  return (
    <section>
      <h3>Explore o alfabeto</h3>
      <p>Toque no nome da letra ou na palavra para ouvir.</p>
      <div className="alphabet-grid">
        {alphabet.map(([upper, lower, name, sound, word, translation]) => (
          <div className="alphabet-item" key={upper}>
            <strong>
              {upper} {lower}
            </strong>
            <SpanishText text={name} />
            <small>{sound}</small>
            <SpanishText text={word} />
            <small>{translation}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
const small = [
  'cero',
  'uno',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
  'once',
  'doce',
  'trece',
  'catorce',
  'quince',
  'dieciséis',
  'diecisiete',
  'dieciocho',
  'diecinueve',
  'veinte',
  'veintiuno',
  'veintidós',
  'veintitrés',
  'veinticuatro',
  'veinticinco',
  'veintiséis',
  'veintisiete',
  'veintiocho',
  'veintinueve',
];
const tens = [
  '',
  '',
  '',
  'treinta',
  'cuarenta',
  'cincuenta',
  'sesenta',
  'setenta',
  'ochenta',
  'noventa',
];
export function numberSpanish(n: number): string {
  if (n < 30) return small[n];
  if (n === 100) return 'cien';
  return tens[Math.floor(n / 10)] + (n % 10 ? ` y ${small[n % 10]}` : '');
}
const months = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];
export function NumberTools() {
  const deviceAvailable = useDeviceVoiceAvailable();
  const recordedNumbers = Array.from({ length: 101 }, (_, n) => n).filter(
    (n) => deviceAvailable || recordedSequence(numberSpanish(n)),
  );
  const [hour, setHour] = useState(8),
    [minute, setMinute] = useState(15),
    [price, setPrice] = useState(8),
    [dictation, setDictation] = useState<number | null>(null),
    [guess, setGuess] = useState(''),
    [checked, setChecked] = useState(false),
    [month, setMonth] = useState(11);
  const time = `${hour === 1 ? 'Es la una' : `Son las ${hour === 0 || hour === 12 ? 'doce' : numberSpanish(hour % 12)}`}${minute === 0 ? ' en punto' : minute === 15 ? ' y cuarto' : minute === 30 ? ' y media' : ` y ${numberSpanish(minute)}`}.`;
  return (
    <>
      <h3>Números de 0 a 100</h3>
      <details>
        <summary>Abrir tabela com áudio</summary>
        <div className="number-grid">
          {Array.from({ length: 101 }, (_, n) => (
            <button
              key={n}
              disabled={!deviceAvailable && !recordedSequence(numberSpanish(n))}
              title={
                deviceAvailable || recordedSequence(numberSpanish(n))
                  ? 'Ouvir número'
                  : 'Gravação ainda não disponível'
              }
              onClick={() => speak(numberSpanish(n))}
            >
              <strong>{n}</strong> · <span lang="es">{numberSpanish(n)}</span>
            </button>
          ))}
        </div>
        <p>
          <SpanishText text="Cien. Ciento uno. Doscientos. Trescientos. Cuatrocientos. Quinientos. Seiscientos. Setecientos. Ochocientos. Novecientos. Mil. Dos mil." />
        </p>
      </details>
      <h3>Um relógio para experimentar</h3>
      <svg
        viewBox="0 0 200 200"
        className="clock"
        role="img"
        aria-label={`Relógio analógico ${hour}:${String(minute).padStart(2, '0')}`}
      >
        <circle cx="100" cy="100" r="92" fill="#f7f1e4" stroke="#c9b3df" strokeWidth="4" />
        {Array.from({ length: 12 }, (_, i) => {
          const angle = ((i + 1) * Math.PI) / 6;
          return (
            <text
              key={i}
              x={100 + 73 * Math.sin(angle)}
              y={105 - 73 * Math.cos(angle)}
              textAnchor="middle"
              fontSize="13"
              fill="#62516e"
            >
              {i + 1}
            </text>
          );
        })}
        <line
          x1="100"
          y1="100"
          x2={100 + 43 * Math.sin((((hour % 12) + minute / 60) * Math.PI) / 6)}
          y2={100 - 43 * Math.cos((((hour % 12) + minute / 60) * Math.PI) / 6)}
          stroke="#7252b5"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <line
          x1="100"
          y1="100"
          x2={100 + 62 * Math.sin((minute * Math.PI) / 30)}
          y2={100 - 62 * Math.cos((minute * Math.PI) / 30)}
          stroke="#a78bc3"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="100" cy="100" r="5" fill="#7252b5" />
      </svg>
      <div className="clock-controls">
        <label>
          Hora: {hour}
          <input
            type="range"
            min="1"
            max="12"
            value={hour}
            onChange={(e) => setHour(+e.target.value)}
          />
        </label>
        <label>
          Minutos: {minute}
          <input
            type="range"
            min="0"
            max="59"
            value={minute}
            onChange={(e) => setMinute(+e.target.value)}
          />
        </label>
      </div>
      <p style={{ textAlign: 'center' }}>
        <strong>
          {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')}
        </strong>
        <br />
        <SpanishText text={time} />
      </p>
      <h3>Calendário em espanhol</h3>
      <label>
        Mês
        <select value={month} onChange={(e) => setMonth(+e.target.value)}>
          {months.map((m, i) => (
            <option key={m} value={i}>
              {m}
            </option>
          ))}
        </select>
      </label>
      <p lang="es">lunes · martes · miércoles · jueves · viernes · sábado · domingo</p>
      <p>
        <SpanishText text={`El mes es ${months[month]}. El primero de ${months[month]}.`} />
      </p>
      <h3>Simulador de preços</h3>
      <label>
        Preço do café (reais): {price}
        <input
          type="range"
          min="1"
          max="100"
          value={price}
          onChange={(e) => setPrice(+e.target.value)}
        />
      </label>
      <SpanishText
        text={`¿Cuánto cuesta el café? Cuesta ${numberSpanish(price)} ${price === 1 ? 'real' : 'reales'}.`}
      />
      <h3>Ditado de números</h3>
      <p className="muted" style={{ fontSize: '.75rem' }}>
        Atividade opcional com os números que têm áudio disponível. A tabela completa continua
        disponível para leitura.
      </p>
      <div className="row">
        <Button
          variant="secondary"
          disabled={!recordedNumbers.length}
          onClick={() => {
            const n = recordedNumbers[Math.floor(Math.random() * recordedNumbers.length)];
            setDictation(n);
            setGuess('');
            setChecked(false);
            void speak(numberSpanish(n));
          }}
        >
          Sortear número com áudio
        </Button>
        {dictation !== null && (
          <Button variant="ghost" onClick={() => speak(numberSpanish(dictation))}>
            Ouvir novamente
          </Button>
        )}
      </div>
      <label>
        Que número você ouviu?
        <input value={guess} onChange={(e) => setGuess(e.target.value)} inputMode="numeric" />
      </label>
      <Button variant="secondary" disabled={dictation === null} onClick={() => setChecked(true)}>
        Conferir número
      </Button>
      {checked && (
        <p role="status">
          {Number(guess) === dictation && guess.trim() ? 'Correto!' : 'Vamos revisar:'} {dictation}{' '}
          — <span lang="es">{numberSpanish(dictation!)}</span>
        </p>
      )}
    </>
  );
}
