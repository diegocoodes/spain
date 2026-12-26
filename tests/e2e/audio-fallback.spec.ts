import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window.speechSynthesis, 'getVoices', { value: () => [] });
    Object.defineProperty(window.speechSynthesis, 'speak', {
      value: () => {
        throw new Error('Unexpected device voice');
      },
    });
  });
});
test('frase do dia e teste da Sofía usam arquivos locais com lista de vozes vazia', async ({
  page,
}) => {
  const tts: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/api/tts')) tts.push(r.url());
  });
  await page.goto('/');
  await page
    .locator('.phrase-card')
    .getByRole('button', { name: 'Ouvir ditado', exact: true })
    .click();
  await expect(page.getByText('Sofía · áudio gravado', { exact: true })).toBeVisible();
  await expect(page.getByText(/Não há voz espanhola/)).toHaveCount(0);
  await page.goto('/configuracoes');
  const narration = page.waitForRequest((r) => r.url().includes('/narration/fernanda-01.mp3'));
  await page.getByRole('button', { name: 'Ouvir a Sofía', exact: true }).click();
  await narration;
  await expect(page.getByText('Sofía · áudio gravado', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Voz adicional do dispositivo (opcional)')).toBeDisabled();
  expect(tts).toHaveLength(0);
});
test('exemplos, alfabeto, números e frases dinâmicas não dependem de síntese do navegador', async ({
  page,
}) => {
  const tts: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/api/tts')) tts.push(r.url());
  });
  await page.goto('/aula/lesson-01');
  await page.getByRole('button', { name: /Explicação/ }).click();
  await page
    .locator('.example')
    .first()
    .getByRole('button', { name: 'Ouvir frase em espanhol', exact: true })
    .click();
  await expect(page.getByText('Sofía · áudio gravado', { exact: true })).toBeVisible();
  await page.goto('/aula/lesson-02');
  await page.getByRole('button', { name: /Explicação/ }).click();
  await page
    .locator('.alphabet-item')
    .nth(7)
    .getByRole('button', { name: 'Ouvir frase em espanhol', exact: true })
    .first()
    .click();
  await expect(page.getByText('Sofía · áudio gravado', { exact: true })).toBeVisible();
  await page.goto('/aula/lesson-03');
  await page.getByRole('button', { name: /Explicação/ }).click();
  await page.getByText('Abrir tabela com áudio', { exact: true }).click();
  await expect(
    page.locator('.number-grid').getByRole('button', { name: '42 · cuarenta y dos', exact: true }),
  ).toBeDisabled();
  await page.locator('.number-grid').getByRole('button', { name: '0 · cero', exact: true }).click();
  await expect(page.getByText('Sofía · áudio gravado', { exact: true })).toBeVisible();
  await page.getByLabel('Minutos:').press('End');
  const clock = page.locator('.clock-controls').locator('xpath=following-sibling::p[1]');
  await expect(
    clock.getByRole('button', { name: 'Ouvir frase em espanhol', exact: true }),
  ).toHaveCount(0);
  expect(tts).toHaveLength(0);
  await expect(page.getByText(/Instale uma voz espanhola/)).toHaveCount(0);
});
test('interromper áudio gravado mantém a reprodução parada', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { played: string[] }).played = [];
    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      value: function (this: HTMLMediaElement) {
        (window as unknown as { played: string[] }).played.push(this.src);
        return Promise.resolve();
      },
    });
  });
  await page.goto('/configuracoes');
  await page.getByRole('button', { name: 'Ouvir a Sofía', exact: true }).click();
  await page.getByRole('button', { name: 'Parar áudio', exact: true }).click();
  const count = await page.evaluate(
    () => (window as unknown as { played: string[] }).played.length,
  );
  await expect(page.getByText('Pausado/finalizado', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { played: string[] }).played.length)).toBe(
    count,
  );
});
