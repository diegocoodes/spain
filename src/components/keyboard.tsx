'use client';
import type { RefObject } from 'react';
export function Keyboard({
  target,
  onChange,
}: {
  target: RefObject<HTMLTextAreaElement | HTMLInputElement | null>;
  onChange: (value: string) => void;
}) {
  return (
    <div className="keyboard" aria-label="Teclado espanhol">
      {'áéíóúüñ¿¡ÁÉÍÓÚÜÑ'.split('').map((char) => (
        <button
          key={char}
          type="button"
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => {
            const field = target.current;
            if (!field || field.disabled || field.readOnly) return;
            const start = field.selectionStart ?? field.value.length,
              end = field.selectionEnd ?? start;
            onChange(field.value.slice(0, start) + char + field.value.slice(end));
            requestAnimationFrame(() => {
              field.focus();
              field.setSelectionRange(start + 1, start + 1);
            });
          }}
        >
          {char}
        </button>
      ))}
    </div>
  );
}
