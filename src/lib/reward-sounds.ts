'use client';
import { pauseNarration } from '@/components/audio';
let current: HTMLAudioElement | null = null;
let unavailable = false;
export function playRewardSound(kind: 'correct' | 'incorrect' | 'complete', enabled: boolean) {
  if (!enabled || typeof Audio === 'undefined') return;
  pauseNarration();
  current?.pause();
  const sound = new Audio(`/sounds/${kind}.wav`);
  current = sound;
  sound.volume = 0.35;
  sound.addEventListener(
    'error',
    () => {
      unavailable = true;
    },
    { once: true },
  );
  void sound.play().catch(() => {
    unavailable = true;
  });
}
export function stopRewardSound() {
  current?.pause();
  current = null;
}
export function rewardSoundUnavailable() {
  return unavailable;
}
