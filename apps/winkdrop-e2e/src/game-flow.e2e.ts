import { expect, test } from '@playwright/test';

const APP_ORIGIN = 'http://localhost:4201';

test.describe('Winkdrop Game Flow & Board Interactions', () => {
  let pageErrors: string[];
  let consoleErrors: string[];
  let failedAssetRequests: string[];

  test.beforeEach(async ({ page }) => {
    pageErrors = [];
    consoleErrors = [];
    failedAssetRequests = [];

    page.on('pageerror', (error) => {
      pageErrors.push(error.message);
    });

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    page.on('response', (response) => {
      if (response.url().startsWith(APP_ORIGIN) && response.status() >= 400) {
        failedAssetRequests.push(`${response.status()} ${response.url()}`);
      }
    });

    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
  });

  test.afterEach(() => {
    expect(pageErrors, `Uncaught page errors: ${pageErrors.join('\n')}`).toEqual([]);
    expect(consoleErrors, `Console errors: ${consoleErrors.join('\n')}`).toEqual([]);
    expect(failedAssetRequests, `Failed same-origin requests: ${failedAssetRequests.join('\n')}`).toEqual([]);
  });

  test('should load intro screen, Winkdrop branding, and shared emoji dataset', async ({ page }) => {
    await expect(page).toHaveTitle('Winkdrop');

    const heading = page.locator('h2');
    await expect(heading).toContainText('Welcome to Winkdrop!', { timeout: 15000 });

    const playBtn = page.locator('button.play-cta');
    await expect(playBtn).toBeVisible({ timeout: 15000 });
    await expect(playBtn).toBeEnabled();

    // Verify shared emoji dataset is served cleanly from /assets/emoji-data.json
    const emojiResponse = await page.request.get(`${APP_ORIGIN}/assets/emoji-data.json`);
    expect(emojiResponse.ok()).toBe(true);
    const emojiPayload = await emojiResponse.json();
    const groups = Array.isArray(emojiPayload) ? emojiPayload : emojiPayload.groups;
    expect(Array.isArray(groups)).toBe(true);
    expect(groups.length).toBeGreaterThan(0);
  });

  test('should navigate to game board and render a 7x5 emoji grid', async ({ page }) => {
    const playBtn = page.locator('button.play-cta');
    await expect(playBtn).toBeVisible({ timeout: 15000 });
    await playBtn.click();

    await expect(page).toHaveURL(/\/game$/);
    await expect(page.locator('#game-board')).toBeVisible({ timeout: 15000 });

    // Default grid is 7 rows x 5 columns = 35 tiles
    const tiles = page.locator('wd-game-board-tile .tile-overlay');
    await expect(tiles).toHaveCount(35, { timeout: 15000 });

    // Every tile should render a non-empty emoji glyph
    const tileTexts = await tiles.allTextContents();
    expect(tileTexts.every((text) => text.trim().length > 0)).toBe(true);

    // HUD displays initial level
    await expect(page.locator('.level-value')).toContainText('1');
  });

  test('should support pointer swipe interactions and hint activation on the board', async ({ page }) => {
    await page.locator('button.play-cta').click();
    await expect(page.locator('#game-board')).toBeVisible({ timeout: 15000 });

    // Wait for initial board setup/cascade to settle and unlock the Hint button
    const hintBtn = page.locator('button:has(mat-icon[aria-label="Hint button to reveal a possible match"])');
    await expect(hintBtn).toBeEnabled({ timeout: 20000 });

    // Trigger Hint and confirm hint button disables while hint highlights potential match tiles
    await hintBtn.click();
    await expect(hintBtn).toBeDisabled({ timeout: 5000 });

    // Perform a pointer drag/swipe gesture across two adjacent tiles
    const firstTile = page.locator('wd-game-board-tile .game-tile').first();
    const box = await firstTile.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      const startX = box.x + box.width / 2;
      const startY = box.y + box.height / 2;

      await page.mouse.move(startX, startY);
      await page.mouse.down();
      await page.mouse.move(startX + box.width, startY, { steps: 8 });
      await page.mouse.up();
    }

    await expect(page.locator('#game-board')).toBeVisible();
  });

  test('should prompt confirmation dialog when navigating home from /game', async ({ page }) => {
    await page.locator('button.play-cta').click();
    await expect(page).toHaveURL(/\/game$/);
    await expect(page.locator('#game-board')).toBeVisible({ timeout: 15000 });

    // Click toolbar home button
    await page.locator('button.home-link').click();

    const dialog = page.locator('wd-confirm-nav');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await expect(dialog).toContainText('You sure...');

    // Cancel first and confirm we stay on /game
    await dialog.getByRole('button', { name: 'Keep playing' }).click();
    await expect(dialog).not.toBeVisible({ timeout: 5000 });
    await expect(page).toHaveURL(/\/game$/);

    // Open again and confirm navigation back to intro
    await page.locator('button.home-link').click();
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.getByRole('button', { name: 'Ok' }).click();

    await expect(page).toHaveURL(`${APP_ORIGIN}/`);
    await expect(page.locator('button.play-cta')).toBeVisible({ timeout: 10000 });
  });
});
