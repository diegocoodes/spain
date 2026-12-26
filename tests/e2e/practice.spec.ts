import { test, expect, type Page } from '@playwright/test';
import { lessons } from '../../src/content/lessons';
import { textPractice } from '../../src/content/text-practice';
import type { Exercise } from '../../src/schemas/content';
const items = lessons['lesson-01'].exercises.map(textPractice);
async function answer(page: Page, ex: Exercise, wrong = false) {
  const card = page.locator('.exercise');
  await expect(card).toHaveCount(1);
  await expect(card.getByRole('heading')).toHaveText(ex.prompt);
  if (ex.type === 'choice' || ex.type === 'interpretation')
    await card
      .getByRole('radio', {
        name: wrong ? ex.options.find((o) => !ex.answers.includes(o))! : ex.answers[0],
        exact: true,
      })
      .check();
  else if (ex.type === 'order') {
    for (const name of ex.words)
      await card
        .locator('[aria-label="Palavras disponíveis"]')
        .getByRole('button', { name, exact: true })
        .first()
        .click();
  } else if (ex.type === 'match') {
    for (const [left, right] of ex.pairs) {
      await card
        .locator('.match-grid>div')
        .nth(0)
        .getByRole('button', { name: left, exact: true })
        .click();
      await card
        .locator('.match-grid>div')
        .nth(1)
        .getByRole('button', { name: right, exact: true })
        .click();
    }
  } else await card.getByRole('textbox').fill(wrong ? 'errado' : ex.answers[0]);
  await card.getByRole('button', { name: 'Conferir resposta' }).click();
  await expect(card.getByRole('status')).toContainText(
    wrong ? 'Vamos revisar' : 'Resposta correta',
  );
}
async function continueQuestion(page: Page) {
  await page.getByRole('button', { name: /^(Continuar|Ver resultado)$/ }).click();
}
test('quatro rodadas, seis formatos textuais, XP, níveis e repetição sem duplicidade', async ({
  page,
}) => {
  await page.addInitScript(() => {
    (window as unknown as { played: string[] }).played = [];
    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      value: function (this: HTMLMediaElement) {
        (window as unknown as { played: string[] }).played.push(this.src);
        return Promise.resolve();
      },
    });
  });
  await page.goto('/pratica/lesson-01');
  await expect(page.locator('.practice-rounds>button')).toHaveCount(4);
  for (let round = 0; round < 4; round++) {
    await page.locator('.practice-rounds>button').nth(round).click();
    for (const ex of items.slice(round * 5, round * 5 + 5)) {
      await answer(page, ex);
      await continueQuestion(page);
    }
    await expect(page.getByRole('heading', { name: 'Rodada concluída!' })).toBeVisible();
    await expect(page.locator('.result-stats')).toContainText('+70');
    if (round === 1) await expect(page.getByText('Você subiu de nível!')).toBeVisible();
    await page.getByRole('button', { name: 'Escolher próxima rodada' }).click();
  }
  await expect(page.locator('.practice-level-mini')).toContainText('280 XP');
  await expect(page.locator('.practice-level-mini')).toContainText('Nível 3');
  await page.locator('.practice-rounds>button').first().click();
  for (const ex of items.slice(0, 5)) {
    await answer(page, ex);
    await continueQuestion(page);
  }
  await expect(page.locator('.result-stats')).toContainText('+0');
  await expect(
    page.getByText('Bônus desta rodada já conquistado.', { exact: false }),
  ).toBeVisible();
  const played = await page.evaluate(() => (window as unknown as { played: string[] }).played);
  expect(played.some((s) => s.endsWith('/sounds/correct.wav'))).toBe(true);
  expect(played.some((s) => s.endsWith('/sounds/complete.wav'))).toBe(true);
  expect(played.some((s) => s.includes('/api/tts'))).toBe(false);
  await page.screenshot({ path: 'artifacts/practice-result-desktop.png', fullPage: true });
});
test('erro gentil, retomada após recarregar e controle de sons persistente', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { played: string[] }).played = [];
    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      value: function (this: HTMLMediaElement) {
        (window as unknown as { played: string[] }).played.push(this.src);
        return Promise.resolve();
      },
    });
  });
  await page.goto('/pratica/lesson-01');
  await page.locator('.practice-rounds>button').first().click();
  await answer(page, items[0], true);
  expect(
    await page.evaluate(() =>
      (window as unknown as { played: string[] }).played.some((p) =>
        p.endsWith('/sounds/incorrect.wav'),
      ),
    ),
  ).toBe(true);
  await page.reload();
  await page.getByRole('button', { name: 'Continuar rodada', exact: true }).click();
  await expect(page.locator('.feedback')).toContainText('Vamos revisar');
  await expect(
    page.locator('.exercise').getByRole('button', { name: 'Conferir resposta' }),
  ).toHaveCount(0);
  await continueQuestion(page);
  await expect(page.locator('.exercise h3')).toHaveText(items[1].prompt);
  await page.getByRole('button', { name: 'Silenciar efeitos' }).click();
  await answer(page, items[1]);
  expect(
    await page.evaluate(() => (window as unknown as { played: string[] }).played),
  ).toHaveLength(0);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Ativar efeitos' })).toBeVisible();
});
test('perguntas e resultado sem overflow nas oito larguras', async ({ page }) => {
  await page.goto('/pratica/lesson-01');
  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'artifacts/practice-picker-mobile.png', fullPage: true });
  await page.locator('.practice-rounds>button').first().click();
  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'artifacts/practice-question-mobile.png', fullPage: true });
  await answer(page, items[0]);
  await page.screenshot({ path: 'artifacts/practice-feedback-mobile.png', fullPage: true });
});
test('narração gravada reproduz sem voz instalada, arquivos e áudio offline aceitam range', async ({
  page,
  context,
}) => {
  await page.goto('/aula/lesson-01');
  await page.getByRole('button', { name: /Vocabulário/ }).click();
  await page
    .locator('.vocab-item')
    .first()
    .getByRole('button', { name: 'Ouvir frase em espanhol', exact: true })
    .first()
    .click();
  await expect(page.getByText('Sofía · áudio gravado', { exact: true })).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.querySelector<HTMLAudioElement>('.recorded-narration audio')?.error?.message ??
          '',
      ),
    )
    .toBe('');
  await page.getByRole('button', { name: 'Fechar player' }).click();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect
    .poll(() =>
      page.evaluate(
        async () =>
          !!(await (await caches.open('hola-diego-v4')).match('/narration/lesson-01-d1.mp3')),
      ),
    )
    .toBe(true);
  await context.setOffline(true);
  const result = await page.evaluate(async () => {
    const r = await fetch('/narration/lesson-01-d1.mp3', { headers: { Range: 'bytes=0-1023' } });
    return {
      status: r.status,
      bytes: (await r.arrayBuffer()).byteLength,
      type: r.headers.get('content-type'),
    };
  });
  expect(result.status).toBe(206);
  expect(result.bytes).toBe(1024);
  expect(result.type).toContain('audio');
  await page
    .locator('.vocab-item')
    .first()
    .getByRole('button', { name: 'Ouvir frase em espanhol', exact: true })
    .first()
    .click();
  await expect(page.getByText('Sofía · áudio gravado', { exact: true })).toBeVisible();
  await context.setOffline(false);
});
