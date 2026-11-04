import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import type { ApiResponse, Lead } from '@crm/contracts';

async function register(page: Page) {
  const email = `smoke-${Date.now()}-${Math.random().toString(36).slice(2)}@example.test`;
  await page.goto('/register');
  await page.locator('input[name="name"]').fill('Smoke User');
  await page.locator('input[name="company"]').fill('Smoke Company');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill('password123');
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(page.getByRole('heading', { name: /Welcome Back/ })).toBeVisible();
  return email;
}

test('protected routes, registration, profile update, logout and login', async ({ page }) => {
  await page.goto('/leads');
  await expect(page).toHaveURL(/\/login$/);
  const email = await register(page);
  await page.goto('/settings');
  await page.locator('input[name="name"]').fill('Updated Smoke User');
  await page.getByRole('button', { name: 'Save changes', exact: true }).click();
  await expect(page.getByText('Profile updated', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.locator('input[name="name"]')).toHaveValue('Updated Smoke User');
  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('banner').getByRole('button', { name: 'Log out', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill('password123');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Welcome Back/ })).toBeVisible();
  await expect(page.getByText('Updated', { exact: true })).toBeVisible();
});

test('lead creation, editing, pipeline drag persistence and deletion', async ({ page }) => {
  await register(page);
  await page.goto('/leads');
  await page.getByRole('button', { name: 'Add lead', exact: true }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('input[name="name"]').fill('Browser Lead');
  await dialog.locator('input[name="company"]').fill('Browser Company');
  await dialog.locator('input[name="value"]').fill('2500');
  await dialog.getByRole('button', { name: 'Create lead', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  const row = page.getByRole('row').filter({ hasText: 'Browser Lead' });
  await expect(row).toBeVisible();
  await row.getByRole('button', { name: 'Lead actions' }).click();
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await dialog.locator('input[name="name"]').fill('Updated Browser Lead');
  await dialog.getByRole('button', { name: 'Save changes', exact: true }).click();
  await expect(page.getByRole('row').filter({ hasText: 'Updated Browser Lead' })).toBeVisible();

  await page.goto('/pipeline');
  const source = page
    .getByTestId('pipeline-stage-New')
    .getByRole('button', { name: 'Drag', exact: true });
  const target = page.getByTestId('pipeline-stage-Qualified');
  const start = await source.boundingBox();
  const end = await target.boundingBox();
  if (!start || !end) throw new Error('Pipeline drag elements are not visible');
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x + 15, start.y + 15, { steps: 5 });
  await page.mouse.move(end.x + end.width - start.width / 2 - 12, start.y + 20, { steps: 20 });
  await expect(target.getByText('Updated Browser Lead', { exact: true })).toBeVisible();
  const saved = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/leads/reorder') &&
      response.request().method() === 'PATCH' &&
      response.ok(),
  );
  await page.mouse.up();
  await saved;
  await page.reload();
  await expect(
    page.getByTestId('pipeline-stage-Qualified').getByText('Updated Browser Lead', { exact: true }),
  ).toBeVisible();

  await page.goto('/leads');
  await page
    .getByRole('row')
    .filter({ hasText: 'Updated Browser Lead' })
    .getByRole('button', { name: 'Lead actions' })
    .click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByRole('row').filter({ hasText: 'Updated Browser Lead' })).toHaveCount(0);
});

test('contact, task and note workflows with linked records', async ({ page, request }) => {
  await register(page);
  const token = await page.evaluate(() => localStorage.getItem('ttp_crm_token'));
  const response = await request.post('http://localhost:8000/api/leads', {
    headers: { Authorization: `Bearer ${token}` },
    data: { name: 'Related Lead', company: 'Related Company' },
  });
  expect(response.status()).toBe(201);
  const lead: ApiResponse<Lead> = await response.json();
  await page.goto('/contacts');
  await page.getByRole('button', { name: 'Add contact', exact: true }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('input[name="name"]').fill('Browser Contact');
  await dialog.locator('input[name="company"]').fill('Related Company');
  await dialog.getByRole('button', { name: 'Add contact', exact: true }).click();
  await expect(page.getByText('Browser Contact', { exact: true })).toBeVisible();

  await page.goto('/tasks');
  await page.getByRole('button', { name: 'Add task', exact: true }).first().click();
  await expect(dialog.locator('select[name="priority"]')).toHaveValue('Medium');
  await dialog.locator('select[name="relatedLead"]').selectOption(lead.data.id);
  await dialog.locator('input[name="title"]').fill('Browser Task');
  await expect(dialog.locator('input[name="title"]')).toHaveValue('Browser Task');
  await dialog.getByRole('button', { name: 'Create task', exact: true }).click();
  await expect(page.getByText('Browser Task', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Mark as completed' }).click();
  await expect(page.getByText('1 of 1 tasks done', { exact: true })).toBeVisible();

  await page.goto('/notes');
  await page.getByRole('button', { name: 'New note', exact: true }).first().click();
  await dialog.locator('textarea[name="content"]').fill('Browser discovery note');
  await dialog.locator('select[name="lead"]').selectOption(lead.data.id);
  await dialog.getByRole('button', { name: 'Create note', exact: true }).click();
  await expect(page.getByText('Browser discovery note', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('Browser discovery note', { exact: true })).toBeVisible();
  await expect(page.getByText('Related Lead', { exact: true })).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Welcome Back/ })).toBeVisible();
  await expect(page.getByTitle('Browser Contact', { exact: true })).toBeVisible();
});
