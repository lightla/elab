import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ message: 'Unauthorized' }) }));
  await page.goto('/studio');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('idea → Blueprint → starter ZIP → milestone → lesson → reload/resume', async ({ page }) => {
  await page.getByLabel('Tên project').fill('Personal Book Library');
  await page.getByLabel('Mô tả ngắn').fill('A small library to track books and reading status.');
  await page.getByLabel('Ai sẽ dùng?').fill('Readers');
  await page.getByLabel('Vấn đề chính cần giải quyết').fill('I lose track of books I own.');
  await page.getByLabel('Chức năng 1').fill('Add a book');
  await page.getByLabel('Moka sẽ ưu tiên lộ trình nào?').selectOption('fullstack-crud');
  await page.getByRole('button', { name: /Tạo blueprint/i }).click();

  await expect(page.getByText(/BLUEPRINT SẴN SÀNG · V2/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Personal Book Library' })).toBeVisible();
  await expect(page.getByText(/Starter project preview/)).toBeVisible();
  await page.getByText('Chỉnh sửa Blueprint trước khi sinh source').click();
  await page.getByLabel('Chức năng cốt lõi').fill('Add a book\nTrack reading status');
  await page.getByRole('button', { name: /Validate và áp dụng/i }).click();
  await expect(page.getByText('Track reading status', { exact: true })).toBeVisible();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Tải starter ZIP/i }).click();
  const archive = await download;
  expect(archive.suggestedFilename()).toBe('personal-book-library-starter.zip');

  await page.getByRole('link', { name: /Mở lộ trình học tương ứng/i }).click();
  await expect(page).toHaveURL(/\/build\?goal=fullstack-crud/);
  await expect(page.getByRole('heading', { name: 'Personal Book Library' })).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Tiến độ project' })).toHaveAttribute('aria-valuenow', '0');

  const firstMilestone = page.locator('#milestone-scope');
  await firstMilestone.getByRole('checkbox').first().check();
  await firstMilestone.getByRole('checkbox').nth(1).check();
  await firstMilestone.getByRole('checkbox').nth(2).check();
  await firstMilestone.getByLabel(/Evidence \/ output/i).fill('pnpm --filter web build: PASS');
  await firstMilestone.getByRole('button', { name: 'Tôi đã chạy và đạt' }).click();
  await expect(firstMilestone.getByRole('status')).toContainText('Người học xác nhận đạt');
  await firstMilestone.getByRole('button', { name: /Hoàn thành chặng/i }).click();
  await expect(page.getByRole('progressbar', { name: 'Tiến độ project' })).toHaveAttribute('aria-valuenow', '17');
  await firstMilestone.locator('summary').first().click();

  const lessonLink = page.getByRole('link', { name: 'Cấu trúc Next.js + NestJS' });
  await expect(lessonLink).toBeVisible();
  await lessonLink.scrollIntoViewIfNeeded();
  await lessonLink.click();
  await expect(page).toHaveURL(/\/learn\/structure/);
  const completeLesson = page.getByRole('button', { name: /Đánh dấu hoàn thành/i });
  await expect(completeLesson).toHaveAttribute('aria-pressed', 'false');
  await completeLesson.click();
  await expect(page.getByRole('button', { name: /Đã hoàn thành/i })).toHaveAttribute('aria-pressed', 'true');

  await page.goBack();
  await expect(page.getByRole('link', { name: /Tiếp tục bài học/i })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('progressbar', { name: 'Tiến độ project' })).toHaveAttribute('aria-valuenow', '17');
  await expect(page.getByRole('link', { name: /Tiếp tục bài học/i })).toBeVisible();
  await expect(page.locator('#milestone-scope').getByText('Đã hoàn thành').first()).toBeVisible();
  await page.locator('#milestone-scope').locator('summary').first().click();
  await expect(page.locator('#milestone-scope').getByRole('status')).toContainText('Người học xác nhận đạt');
});

test('Blueprint editor validates live, reviews domain/routes and refreshes the generated preview', async ({ page }) => {
  await page.getByLabel('Tên project').fill('Route Review Board');
  await page.getByLabel('Mô tả ngắn').fill('Review routes and domain model changes.');
  await page.getByLabel('Ai sẽ dùng?').fill('Project reviewers');
  await page.getByLabel('Vấn đề chính cần giải quyết').fill('Keep the project plan consistent.');
  await page.getByLabel('Chức năng 1').fill('Review project');
  await page.getByRole('button', { name: /Tạo blueprint/i }).click();

  const editorToggle = page.getByRole('button', { name: /Chỉnh sửa Blueprint trước khi sinh source/i });
  await editorToggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(/Dữ liệu nháp hợp lệ theo Blueprint v2/)).toBeVisible();
  await page.getByLabel(/Entity \| mô tả/).fill('Review | A reviewable project record.');
  await page.getByLabel(/Path \| screen \| purpose/).fill('not-a-route | ReviewList | Invalid path');
  await expect(page.locator('#blueprint-editor-panel [role="alert"]')).toContainText('must start');
  await expect(page.getByRole('button', { name: /Validate và áp dụng/i })).toBeDisabled();

  await page.getByLabel(/Path \| screen \| purpose/).fill('/reviews | ReviewList | Browse project reviews');
  await expect(page.getByText(/2 nhóm thay đổi chưa áp dụng/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Validate và áp dụng/i })).toBeEnabled();
  await page.getByRole('button', { name: /Validate và áp dụng/i }).click();
  await expect(page.locator('#blueprint-editor-panel p[role="status"]')).toHaveText('Đã áp dụng Blueprint. File preview, routes và ZIP đang phản ánh phiên bản mới.');
  await expect(page.locator('p.font-mono').filter({ hasText: '/reviews' })).toBeVisible();
  await expect(page.getByText('Review', { exact: true }).first()).toBeVisible();
});

test('cloud sync is opt-in, offline-safe, and local backup restores projects without account access', async ({ page, context }) => {
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'account-e2e', username: 'sync-user', name: 'Sync User', role: 'owner', active: true }) }));
  await page.route('**/api/learning/projects?page=1&limit=50', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [], total: 0, page: 1, limit: 50 }) }));
  const remoteProjectId = '123e4567-e89b-42d3-a456-426614174000';
  await page.route('**/api/learning/projects', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    const blueprint = route.request().postDataJSON();
    return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ id: remoteProjectId, revision: 1, blueprint, slug: blueprint.project.slug, name: blueprint.project.name, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }) });
  });
  await page.route(`**/api/learning/projects/${remoteProjectId}/session`, async (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ projectId: remoteProjectId, revision: 0, payload: null }) });
    const body = route.request().postDataJSON();
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ projectId: remoteProjectId, revision: 1, payload: body.payload }) });
  });
  await expect(page.getByRole('heading', { name: 'Đồng bộ tài khoản & sao lưu' })).toBeVisible();
  await page.getByLabel('Tên project').fill('Backup Recovery Shelf');
  await page.getByLabel('Mô tả ngắn').fill('A shelf used to verify backup restore.');
  await page.getByLabel('Ai sẽ dùng?').fill('Readers');
  await page.getByLabel('Vấn đề chính cần giải quyết').fill('Keep a backup before changing devices.');
  await page.getByLabel('Chức năng 1').fill('Save a book');
  await page.getByRole('button', { name: /Tạo blueprint/i }).click();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Xuất backup JSON' }).click();
  const backup = await download;
  expect(backup.suggestedFilename()).toMatch(/^moka-backup-.*\.json$/);
  const backupPath = await backup.path();
  expect(backupPath).toBeTruthy();

  await page.getByRole('button', { name: 'Xóa Backup Recovery Shelf' }).click();
  await expect(page.getByText('Chưa có project nào.')).toBeVisible();
  await page.locator('input[type="file"]').nth(1).setInputFiles(backupPath!);
  await expect(page.getByRole('button', { name: /Backup Recovery Shelf Cập nhật/ })).toBeVisible();
  await expect(page.getByText(/Đã nhập 1 project/)).toBeVisible();

  await context.setOffline(true);
  await expect(page.getByText('Offline', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Đồng bộ ngay' })).toBeDisabled();
  await context.setOffline(false);
  await page.getByRole('button', { name: 'Đồng bộ ngay' }).click();
  await expect(page.locator('section[aria-labelledby="cloud-sync-title"] p[role="status"]')).toContainText('Đồng bộ xong · 2 thay đổi tải lên · 0 thay đổi tải xuống · 0 xung đột');
});

test('concurrent local and cloud Blueprint edits require an explicit choice before retry', async ({ page }) => {
  const remoteProjectId = '123e4567-e89b-42d3-a456-426614174001';
  type MockBlueprint = { project: { name: string; slug: string; description: string }; [key: string]: unknown };
  let remoteProject: { id: string; revision: number; blueprint: MockBlueprint; slug: string; name: string; createdAt: string; updatedAt: string } | undefined;
  let remoteSession: { projectId: string; revision: number; payload: unknown } = { projectId: remoteProjectId, revision: 0, payload: null };
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'account-conflict', username: 'sync-user', name: 'Sync User', role: 'owner', active: true }) }));
  await page.route('**/api/learning/projects?page=1&limit=50', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: remoteProject ? [remoteProject] : [], total: remoteProject ? 1 : 0, page: 1, limit: 50 }) }));
  await page.route('**/api/learning/projects', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    const blueprint = route.request().postDataJSON() as MockBlueprint;
    remoteProject = { id: remoteProjectId, revision: 1, blueprint, slug: blueprint.project.slug, name: blueprint.project.name, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(remoteProject) });
  });
  await page.route(`**/api/learning/projects/${remoteProjectId}`, async (route) => {
    if (route.request().method() !== 'PUT') return route.continue();
    const body = route.request().postDataJSON() as { blueprint: MockBlueprint };
    remoteProject = { ...remoteProject!, revision: remoteProject!.revision + 1, blueprint: body.blueprint, name: body.blueprint.project.name, slug: body.blueprint.project.slug, updatedAt: new Date().toISOString() };
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(remoteProject) });
  });
  await page.route(`**/api/learning/projects/${remoteProjectId}/session`, async (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(remoteSession) });
    const body = route.request().postDataJSON() as { payload: unknown };
    remoteSession = { ...remoteSession, revision: remoteSession.revision + 1, payload: body.payload };
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(remoteSession) });
  });

  await page.getByLabel('Tên project').fill('Conflict Resolution Shelf');
  await page.getByLabel('Mô tả ngắn').fill('Resolve concurrent Blueprint updates safely.');
  await page.getByLabel('Ai sẽ dùng?').fill('Readers');
  await page.getByLabel('Vấn đề chính cần giải quyết').fill('Keep two-device edits safe.');
  await page.getByLabel('Chức năng 1').fill('Save a book');
  await page.getByRole('button', { name: /Tạo blueprint/i }).click();
  await page.getByRole('button', { name: 'Đồng bộ ngay' }).click();
  await expect(page.locator('section[aria-labelledby="cloud-sync-title"] p[role="status"]')).toContainText('Đồng bộ xong');

  await page.getByText('Chỉnh sửa Blueprint trước khi sinh source').click();
  await page.getByLabel('Chức năng cốt lõi').fill('Save a book\\nAdd reading tags');
  await page.getByRole('button', { name: /Validate và áp dụng/i }).click();
  remoteProject = { ...remoteProject!, revision: remoteProject!.revision + 1, blueprint: { ...remoteProject!.blueprint, project: { ...remoteProject!.blueprint.project, description: 'Changed on another device' } } };

  await page.getByRole('button', { name: 'Đồng bộ ngay' }).click();
  await expect(page.getByText('Blueprint thay đổi ở cả hai nơi')).toBeVisible();
  await page.getByRole('button', { name: 'Giữ bản trên thiết bị' }).click();
  await page.getByRole('button', { name: 'Đồng bộ ngay' }).click();
  await expect(page.locator('section[aria-labelledby="cloud-sync-title"] p[role="status"]')).toContainText('1 thay đổi tải lên');
  expect(remoteProject?.revision).toBe(3);
  expect(remoteProject?.blueprint.project.description).not.toBe('Changed on another device');
});

test('invalid idea is announced and keyboard-accessible labels remain available', async ({ page }) => {
  await page.getByLabel('Tên project').focus();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Mô tả ngắn')).toBeFocused();
  await page.getByRole('button', { name: /Tạo blueprint/i }).click();
  await expect(page.locator('[role="alert"]').filter({ hasText: 'Cần kiểm tra lại thông tin' })).toBeVisible();
  await expect(page.getByLabel('Tên project')).toBeVisible();
  await expect(page.getByLabel('Mô tả ngắn')).toBeVisible();
  await expect(page.getByLabel('Ai sẽ dùng?')).toBeVisible();
});

test('mobile Studio and Guided Project have no unintended horizontal overflow', async ({ page, isMobile }) => {
  await page.setViewportSize({ width: isMobile ? 390 : 390, height: 844 });
  await expect(page.getByRole('heading', { name: /Mô tả project bạn muốn xây/i })).toBeVisible();
  let dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width + 1);

  await page.getByLabel('Tên project').fill('Pocket Reading Shelf');
  await page.getByLabel('Mô tả ngắn').fill('Track a small personal reading shelf.');
  await page.getByLabel('Ai sẽ dùng?').fill('Readers');
  await page.getByLabel('Vấn đề chính cần giải quyết').fill('Remember what to read next.');
  await page.getByLabel('Chức năng 1').fill('Add a book');
  await page.getByRole('button', { name: /Tạo blueprint/i }).click();
  await page.getByRole('link', { name: /Mở lộ trình học tương ứng/i }).click();
  await expect(page.getByRole('heading', { name: 'Pocket Reading Shelf' })).toBeVisible();
  dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width + 1);
});

test('invalid Blueprint import and oversized file are rejected with readable status', async ({ page }) => {
  await page.locator('input[type="file"]').first().setInputFiles({
    name: 'broken-blueprint.json', mimeType: 'application/json', buffer: Buffer.from('{broken'),
  });
  await expect(page.locator('p[role="status"]')).toContainText('Không đọc được JSON');
  await page.locator('input[type="file"]').first().setInputFiles({
    name: 'too-large.json', mimeType: 'application/json', buffer: Buffer.alloc(1_000_001, 32),
  });
  await expect(page.locator('p[role="status"]')).toContainText('vượt quá giới hạn 1 MB');
});

test('local storage quota failure leaves the generated Blueprint visible and explains recovery', async ({ page }) => {
  await page.evaluate(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
  });
  await page.getByLabel('Tên project').fill('Offline Reading Notes');
  await page.getByLabel('Mô tả ngắn').fill('Keep a small list of reading notes.');
  await page.getByLabel('Ai sẽ dùng?').fill('Readers');
  await page.getByLabel('Vấn đề chính cần giải quyết').fill('Notes are scattered.');
  await page.getByLabel('Chức năng 1').fill('Add a note');
  await page.getByRole('button', { name: /Tạo blueprint/i }).click();
  await expect(page.getByText(/BLUEPRINT SẴN SÀNG/)).toBeVisible();
  await expect(page.locator('p[role="status"]')).toContainText('Không thể lưu tự động');
  await expect(page.getByRole('button', { name: /Tải Blueprint JSON/i })).toBeVisible();
});
