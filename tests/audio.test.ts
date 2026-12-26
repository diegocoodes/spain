import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { recordedClip, recordedSequence } from '@/lib/narration';
import { speak, pauseNarration } from '@/components/audio';
import { repository } from '@/lib/database';
import { defaultSettings } from '@/lib/study';
class AudioStub {
  static instances: AudioStub[] = [];
  paused = true;
  currentTime = 0;
  playbackRate = 1;
  onloadedmetadata: (() => void) | null = null;
  ontimeupdate: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public src: string) {
    AudioStub.instances.push(this);
  }
  async play() {
    this.paused = false;
  }
  pause() {
    this.paused = true;
  }
}
beforeEach(() => {
  AudioStub.instances = [];
  vi.stubGlobal('Audio', AudioStub);
  vi.spyOn(repository, 'preferences').mockResolvedValue(defaultSettings);
});
afterEach(() => {
  pauseNarration();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('Reprodução gravada sem dependência de voz instalada', () => {
  it('cobre frase do dia, prévia das configurações e nomes de letras disponíveis', () => {
    for (const text of [
      'Poco a poco, se llega lejos.',
      'Hola, Fernanda. Vamos a practicar español.',
      'hache',
      'eñe',
      'cero',
    ])
      expect(recordedSequence(text), text).toBeDefined();
  });
  it('combina apenas trechos existentes e recusa palavras sem gravação', () => {
    expect(recordedSequence('Hola. Gracias.')).toHaveLength(2);
    expect(recordedSequence('xyzpalabrainexistente')).toBeUndefined();
    expect(recordedSequence('')).toBeUndefined();
  });
  it('toca gravação local sem consultar a API TTS ou a voz do navegador', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    await speak('Hola');
    expect(AudioStub.instances).toHaveLength(1);
    expect(AudioStub.instances[0].src).toBe(recordedClip('Hola')?.src);
    expect(fetch).not.toHaveBeenCalled();
  });
  it('avança uma sequência e cancelar impede reprodução do próximo trecho', async () => {
    const clips = recordedSequence('Hola. Gracias.')!;
    await speak('Hola. Gracias.');
    const first = AudioStub.instances[0];
    first.currentTime = clips[0].end + 1;
    first.ontimeupdate?.();
    expect(AudioStub.instances).toHaveLength(2);
    pauseNarration();
    AudioStub.instances[1].onended?.();
    expect(AudioStub.instances).toHaveLength(2);
    expect(AudioStub.instances.every((x) => x.paused)).toBe(true);
  });
  it('não toca pedido antigo quando o aluno toca em outra palavra antes da leitura das preferências', async () => {
    let resolve!: (v: typeof defaultSettings) => void;
    const pending = new Promise<typeof defaultSettings>((r) => (resolve = r));
    vi.mocked(repository.preferences).mockReturnValueOnce(pending);
    const first = speak('Hola');
    await speak('Gracias');
    resolve(defaultSettings);
    await first;
    expect(AudioStub.instances).toHaveLength(1);
    expect(AudioStub.instances[0].src).toBe(recordedClip('Gracias')?.src);
  });
});
