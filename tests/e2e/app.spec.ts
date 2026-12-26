import { test, expect } from '@playwright/test';
test('perfil antigo mostra Fernanda e mantém o nome original no backup', async ({ page }) => {
  await page.goto('/configuracoes');
  await page.getByLabel('Seu nome', { exact: true }).fill('Diego');
  await page.getByRole('button', { name: 'Salvar preferências' }).click();
  await expect(page.getByText('Preferências salvas.', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Seu nome', { exact: true })).toHaveValue('Fernanda');
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar backup completo' }).click();
  const path = await (await downloaded).path();
  const { readFile } = await import('node:fs/promises');
  const backup = JSON.parse(await readFile(path!, 'utf8'));
  expect(backup.data.settings[0].value.name).toBe('Diego');
  await page.getByLabel('Seu nome', { exact: true }).fill('Ana');
  await page.getByRole('button', { name: 'Salvar preferências' }).click();
  await expect(page.getByText('Preferências salvas.', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Seu nome', { exact: true })).toHaveValue('Ana');
});

test('primeiro acesso, curso e planejamentos', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /¡Hola, Fernanda!/ })).toBeVisible();
  await expect(page).toHaveTitle('¡Hola, Fernanda! · Seu caderno de espanhol');
  const manifest = await (await page.request.get('/manifest.webmanifest')).json();
  expect(manifest.name).toBe('¡Hola, Fernanda! — Espanhol');
  await expect(page.getByText('0 XP')).toBeVisible();
  await page.goto('/curso');
  await expect(page.locator('.course-section')).toHaveCount(4);
  await expect(page.locator('.lesson-card')).toHaveCount(24);
  await page.goto('/aula/lesson-04');
  await expect(page.getByText('Conteúdo em preparação', { exact: true })).toBeVisible();
});
for (const id of ['01', '02', '03'])
  test(`aula ${id}: conteúdo e diálogos`, async ({ page }) => {
    await page.goto(`/aula/lesson-${id}`);
    await expect(page.getByRole('heading', { name: 'Uma nova página começa aqui' })).toBeVisible();
    await page.getByRole('button', { name: /Explicação/ }).click();
    await expect(page.getByRole('heading', { name: 'Entender para se expressar' })).toBeVisible();
    await page.getByRole('button', { name: /Diálogos/ }).click();
    await expect(page.locator('.dialogue')).toHaveCount(3);
    await expect(page.locator('.dialogue-line')).toHaveCount(18);
  });
test('notas, conclusão, favorito, revisão e conversa guiada', async ({ page }) => {
  await page.goto('/caderno');
  await page
    .getByRole('textbox', { name: 'Anotações da aula' })
    .fill('Minha nota persistente: mañana.');
  await expect(page.getByRole('status')).toContainText('Salvo');
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Anotações da aula' })).toHaveValue(
    'Minha nota persistente: mañana.',
  );
  await page.goto('/aula/lesson-01');
  await page.getByRole('button', { name: /Vocabulário/ }).click();
  await page
    .locator('.vocab-item')
    .first()
    .getByRole('button', { name: 'Adicionar', exact: true })
    .click();
  await page.goto('/vocabulario');
  await page.getByRole('button', { name: 'Adicionar Hola aos favoritos' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Remover Hola dos favoritos' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.goto('/revisao');
  await page.getByRole('button', { name: 'Mostrar tradução' }).click();
  await page.getByRole('button', { name: 'Bom', exact: true }).click();
  await expect(page.getByText('0 palavras para hoje')).toBeVisible();
  await page.goto('/curso');
  await page.getByRole('button', { name: 'Marcar concluída' }).first().click();
  await page.reload();
  await expect(page.getByText('Concluída', { exact: true })).toBeVisible();
  await page.goto('/professora');
  await page.getByRole('textbox', { name: 'Sua mensagem' }).fill('Yo llamo Fernanda.');
  await page.getByRole('button', { name: 'Enviar', exact: true }).click();
  await expect(page.getByText(/Forma sugerida: Me llamo Fernanda/)).toBeVisible();
  await page.getByRole('button', { name: 'Me llamo Fernanda.', exact: true }).click();
  await expect(page.locator('.tutor-bubble').last()).toContainText('¡Gracias! ¿De dónde eres?');
});
test('editar calendário e exportar backup', async ({ page }) => {
  await page.goto('/calendario');
  await page.getByRole('button', { name: 'Editar cronograma' }).click();
  await page.getByLabel('Data de início').fill('2027-01-04');
  await page.getByRole('button', { name: 'Salvar cronograma' }).click();
  await expect(page.getByRole('status')).toContainText('Cronograma atualizado');
  await page.getByRole('tab', { name: 'Lista', exact: true }).click();
  await expect(page.getByLabel('Data da aula 1', { exact: true })).toHaveValue('2027-01-05');
  await page.reload();
  await page.getByRole('tab', { name: 'Lista', exact: true }).click();
  await expect(page.getByLabel('Data da aula 1', { exact: true })).toHaveValue('2027-01-05');
  await page.goto('/configuracoes');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar backup completo' }).click();
  expect((await download).suggestedFilename()).toBe('hola-fernanda-backup.json');
});
test('navegação mobile e medidas sem overflow', async ({ page }) => {
  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /¡Hola, Fernanda!/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    if (width === 390 || width === 1440)
      await page.screenshot({ path: `artifacts/home-${width}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Navegação no celular' })
    .getByRole('button', { name: 'Mais' })
    .click();
  await page.locator('.more-panel').getByRole('link', { name: 'Configurações' }).click();
  await expect(page.getByRole('heading', { name: 'Configurações', exact: true })).toBeVisible();
});
test('aulas e páginas auxiliares sem overflow mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  for (const route of [
    '/curso',
    '/aula/lesson-01',
    '/calendario',
    '/caderno',
    '/vocabulario',
    '/revisao',
    '/professora',
    '/progresso',
    '/configuracoes',
  ]) {
    await page.goto(route);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      route,
    ).toBe(true);
  }
  await page.goto('/aula/lesson-02');
  await page.getByRole('button', { name: /Explicação/ }).click();
  await page.screenshot({ path: 'artifacts/lesson-mobile.png', fullPage: true });
});

test('backup restaura notas e modo offline mantém aula e exercícios', async ({ page, context }) => {
  await page.goto('/caderno');
  await page.getByRole('textbox', { name: 'Anotações da aula' }).fill('Nota para restaurar');
  await expect(page.getByRole('status')).toContainText('Salvo');
  await page.goto('/configuracoes');
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar backup completo' }).click();
  const backupPath = await (await downloadEvent).path();
  await page.goto('/caderno');
  await page.getByRole('textbox', { name: 'Anotações da aula' }).fill('Alterada');
  await expect(page.getByRole('status')).toContainText('Salvo');
  await page.goto('/configuracoes');
  await page.getByLabel('Arquivo de backup').setInputFiles(backupPath!);
  await page.getByRole('button', { name: 'Confirmar restauração' }).click();
  await expect(page.getByText('Backup restaurado com sucesso.')).toBeVisible();
  await page.goto('/caderno');
  await expect(page.getByRole('textbox', { name: 'Anotações da aula' })).toHaveValue(
    'Nota para restaurar',
  );
  await page.goto('/aula/lesson-01');
  await page.getByRole('button', { name: /Exercícios/ }).click();
  await page.locator('.practice-rounds>button').first().click();
  await expect(page.locator('.exercise')).toHaveCount(1);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const cache = await caches.open('hola-diego-v4');
        return !!(await cache.match('/aula/lesson-01'));
      }),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: 'Continuar rodada', exact: true }).click();
  await expect(page.locator('.exercise')).toHaveCount(1);
  await page.locator('.exercise').first().getByRole('radio', { name: 'Buenos días.' }).check();
  await page
    .locator('.exercise')
    .first()
    .getByRole('button', { name: 'Conferir resposta' })
    .click();
  await expect(page.locator('.exercise').first().getByRole('status')).toContainText(
    'Resposta correta',
  );
  await page
    .getByRole('navigation', { name: 'Navegação principal' })
    .getByRole('link', { name: 'Meu caderno' })
    .click();
  await expect(page.getByRole('textbox', { name: 'Anotações da aula' })).toHaveValue(
    'Nota para restaurar',
  );
  await context.setOffline(false);
});
