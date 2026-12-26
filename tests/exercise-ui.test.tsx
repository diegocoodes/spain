import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, describe, it, expect } from 'vitest';
import { Keyboard } from '@/components/keyboard';
import { useRef, useState } from 'react';
afterEach(cleanup);
function Field() {
  const ref = useRef<HTMLInputElement>(null),
    [value, setValue] = useState('Hola Diego');
  return (
    <>
      <input
        aria-label="Campo"
        ref={ref}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <Keyboard target={ref} onChange={setValue} />
    </>
  );
}
describe('Teclado espanhol', () => {
  it('substitui a seleção e preserva o restante', () => {
    render(<Field />);
    const field = screen.getByLabelText('Campo') as HTMLInputElement;
    field.setSelectionRange(0, 4);
    fireEvent.click(screen.getByRole('button', { name: /^ñ$/ }));
    expect(field.value).toBe('ñ Diego');
  });
});
