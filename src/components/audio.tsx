'use client';
import { create } from 'zustand';
import { useEffect, useState } from 'react';
import { Volume2, Pause, Square, RotateCcw, X } from 'lucide-react';
import { Button } from './ui/button';
import { repository } from '@/lib/database';
import { useStudy } from '@/hooks/use-study';
import { recordedSequence } from '@/lib/narration';
type AudioState = {
  text: string;
  error: string;
  playing: boolean;
  source: 'recorded' | 'device';
  deviceAvailable: boolean;
  set: (v: Partial<AudioState>) => void;
};
const useAudio = create<AudioState>((set) => ({
  text: '',
  error: '',
  playing: false,
  source: 'device',
  deviceAvailable: false,
  set: (v) => set(v),
}));
let serverAudio: HTMLAudioElement | undefined;
let playbackVersion = 0;
export function pauseNarration(except?: HTMLAudioElement) {
  playbackVersion++;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (serverAudio !== except) serverAudio?.pause();
  document.querySelectorAll('audio').forEach((audio) => {
    if (audio !== except) audio.pause();
  });
  useAudio.getState().set({ playing: false });
}
export async function speak(text: string, slow = false) {
  const state = useAudio.getState();
  pauseNarration();
  const version = playbackVersion;
  const prefs = await repository.preferences();
  if (version !== playbackVersion) return;
  serverAudio = undefined;
  const sequence = recordedSequence(text);
  if (sequence) {
    state.set({ text, error: '', playing: true, source: 'recorded' });
    async function playPart(index: number): Promise<void> {
      if (version !== playbackVersion) return;
      const clip = sequence![index],
        recording = new Audio(clip.src);
      serverAudio = recording;
      recording.playbackRate = slow ? 0.65 : prefs.rate;
      let finished = false;
      const finish = () => {
        if (finished || version !== playbackVersion) return;
        finished = true;
        recording.pause();
        if (index + 1 < sequence!.length) void playPart(index + 1);
        else {
          recording.currentTime = clip.start;
          finished = false;
          state.set({ playing: false });
        }
      };
      recording.onloadedmetadata = () => {
        if (version !== playbackVersion) {
          recording.pause();
          return;
        }
        recording.currentTime = clip.start;
      };
      recording.ontimeupdate = () => {
        if (recording.currentTime >= clip.end) finish();
      };
      recording.onended = finish;
      recording.onerror = () => {
        if (version === playbackVersion)
          state.set({
            playing: false,
            error:
              'Não foi possível carregar esta gravação. Reconecte-se para baixar o áudio; seu progresso está salvo.',
          });
      };
      try {
        await recording.play();
        if (version !== playbackVersion) recording.pause();
      } catch {
        if (version === playbackVersion)
          state.set({
            playing: false,
            error: 'Não foi possível reproduzir esta gravação. Toque em ouvir novamente.',
          });
      }
    }
    await playPart(0);
    return;
  }
  if (!('speechSynthesis' in window)) {
    state.set({
      playing: false,
      error: 'Este trecho ainda não tem áudio gravado. Você pode continuar a atividade por texto.',
    });
    return;
  }
  speechSynthesis.cancel();
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('es'));
  const priorities = ['es-MX', 'es-US', 'es-AR', 'es-CO', 'es-ES'];
  const voice =
    voices.find((v) => v.voiceURI === prefs.voice) ??
    [...voices].sort(
      (a, b) =>
        (priorities.indexOf(a.lang) === -1 ? 99 : priorities.indexOf(a.lang)) -
        (priorities.indexOf(b.lang) === -1 ? 99 : priorities.indexOf(b.lang)),
    )[0];
  if (!voice) {
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      if (version !== playbackVersion) return;
      serverAudio = new Audio(URL.createObjectURL(blob));
      serverAudio.playbackRate = slow ? 0.65 : prefs.rate;
      serverAudio.onended = () => state.set({ playing: false });
      await serverAudio.play();
      state.set({ text, playing: true, error: '', source: 'device' });
    } catch {
      if (version !== playbackVersion) return;
      state.set({
        error:
          'Este trecho ainda não tem áudio gravado. Você pode continuar a atividade por texto.',
      });
    }
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = slow ? 0.65 : prefs.rate;
  utterance.onend = () => {
    if (version === playbackVersion) state.set({ playing: false });
  };
  utterance.onerror = () => {
    if (version === playbackVersion) state.set({ playing: false });
  };
  state.set({ text, playing: true, error: '', source: 'device' });
  speechSynthesis.speak(utterance);
}
export function SpanishText({ text, hidden = false }: { text: string; hidden?: boolean }) {
  const deviceAvailable = useAudio((s) => s.deviceAvailable);
  const sequence = recordedSequence(text),
    playable = !!sequence || deviceAvailable;
  return (
    <span className="spanish-text" lang="es">
      {!hidden &&
        text.split(/(\s+)/).map((word, i) =>
          word.trim() && (recordedSequence(word) || deviceAvailable) ? (
            <button
              key={i}
              className="word-audio"
              onClick={() => speak(word)}
              title="Ouvir palavra"
            >
              {word}
            </button>
          ) : (
            word
          ),
        )}
      {!hidden && sequence && <span className="narration-source">gravado</span>}
      {playable && (
        <>
          <button
            className="icon-button"
            onClick={() => speak(text)}
            aria-label={hidden ? 'Ouvir ditado' : 'Ouvir frase em espanhol'}
          >
            <Volume2 size={16} />
          </button>
          <button
            className="slow-button"
            onClick={() => speak(text, true)}
            aria-label="Ouvir lentamente"
          >
            0,65×
          </button>
        </>
      )}
    </span>
  );
}
export function useDeviceVoiceAvailable() {
  return useAudio((state) => state.deviceAvailable);
}
export function AudioPlayer() {
  const { text, error, playing, source, set } = useAudio();
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const update = () =>
      set({
        deviceAvailable: speechSynthesis.getVoices().some((voice) => voice.lang.startsWith('es')),
      });
    update();
    speechSynthesis.addEventListener('voiceschanged', update);
    return () => speechSynthesis.removeEventListener('voiceschanged', update);
  }, [set]);
  return (
    (text || error) && (
      <div className="audio-player" role="status">
        {error ? (
          <p>{error}</p>
        ) : (
          <>
            <Volume2 size={18} />
            <span>{source === 'recorded' ? 'Sofía · áudio gravado' : 'Voz do dispositivo'}</span>
            <button
              aria-label="Pausar ou continuar áudio"
              onClick={() => {
                if (serverAudio) {
                  if (serverAudio.paused) {
                    void serverAudio
                      .play()
                      .then(() => set({ playing: true }))
                      .catch(() =>
                        set({ playing: false, error: 'Toque em ouvir novamente para reproduzir.' }),
                      );
                  } else {
                    serverAudio.pause();
                    set({ playing: false });
                  }
                } else if (speechSynthesis.paused) speechSynthesis.resume();
                else speechSynthesis.pause();
              }}
            >
              <Pause size={18} />
            </button>
            <button aria-label="Repetir áudio" onClick={() => speak(text)}>
              <RotateCcw size={18} />
            </button>
            <button
              aria-label="Parar áudio"
              onClick={() => {
                pauseNarration();
              }}
            >
              <Square size={16} />
            </button>
            <small>{playing ? 'Reproduzindo' : 'Pausado/finalizado'}</small>
          </>
        )}
        <button
          aria-label="Fechar player"
          onClick={() => {
            pauseNarration();
            set({ text: '', error: '', playing: false });
          }}
        >
          <X size={18} />
        </button>
      </div>
    )
  );
}
export function VoiceSettings() {
  const { settings } = useStudy();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]),
    [message, setMessage] = useState('');
  useEffect(() => {
    const load = () =>
      setVoices(speechSynthesis.getVoices().filter((v) => v.lang.startsWith('es')));
    if ('speechSynthesis' in window) {
      load();
      speechSynthesis.addEventListener('voiceschanged', load);
      return () => speechSynthesis.removeEventListener('voiceschanged', load);
    }
  }, []);
  return (
    <div className="form-grid">
      <label>
        Voz adicional do dispositivo (opcional)
        <select
          value={voices.some((v) => v.voiceURI === settings.voice) ? settings.voice : ''}
          disabled={!voices.length}
          onChange={async (e) => {
            const p = await repository.preferences();
            await repository.savePreferences({ ...p, voice: e.target.value });
            setMessage('Voz salva.');
          }}
        >
          <option value="">
            {voices.length ? 'Selecionar automaticamente' : 'Usando gravações da Sofía'}
          </option>
          {voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name} ({v.lang})
            </option>
          ))}
        </select>
      </label>
      <label>
        Velocidade
        <select
          value={settings.rate}
          onChange={async (e) => {
            const p = await repository.preferences();
            await repository.savePreferences({ ...p, rate: Number(e.target.value) });
            setMessage('Velocidade salva.');
          }}
        >
          {[0.65, 0.8, 1, 1.2].map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </select>
      </label>
      <Button
        variant="secondary"
        onClick={() => speak('Hola, Fernanda. Vamos a practicar español.')}
      >
        Ouvir a Sofía
      </Button>
      <p role="status">{message}</p>
    </div>
  );
}
