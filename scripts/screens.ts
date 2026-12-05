// Screenshots of the main views at phone and desktop size, for before/after design reviews.
// Logs in with a demo code on a fresh browser profile, so it never touches real data.
//
// Usage:
//   npm run build && npx vite preview --port 5191 --strictPort      # in another terminal
//   node scripts/screens.ts                                        # writes docs/screens/*.png
// Env: BASE (default http://localhost:5191), OUT (default docs/screens), CHROME (default /usr/bin/google-chrome)
import fs from 'node:fs';
import { chromium, type Page } from 'playwright-core';

const BASE = process.env.BASE ?? 'http://localhost:5191';
const OUT = process.env.OUT ?? 'docs/screens';
const CHROME = process.env.CHROME ?? '/usr/bin/google-chrome';
const CODE = '2468';
const SIZES = [
  { name: '375', width: 375, height: 812 },
  { name: '1440', width: 1440, height: 900 },
];

const settle = (page: Page) => page.waitForTimeout(700); // let the 150-250ms entry motion finish
const btn = (page: Page, name: string | RegExp) => page.getByRole('button', { name }).first();

async function unlock(page: Page, url: string, firstRun: boolean) {
  await page.goto(url);
  if (firstRun) {
    await page.getByRole('button', { name: 'English' }).click();
    const pins = page.locator('form input[inputmode=numeric]');
    await pins.nth(0).fill(CODE);
    await pins.nth(1).fill(CODE);
    await page.getByRole('button', { name: 'Save and start' }).click();
  }
  await page.getByLabel('Search city').fill(CODE);
  await page.getByLabel('Search city').press('Enter');
  await page.getByText('What do you need right now?').waitFor();
}

async function back(page: Page, times = 1) {
  for (let i = 0; i < times; i++) await page.getByRole('button', { name: 'Back', exact: true }).first().click();
}

async function run() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME });
  for (const size of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height } });
    const page = await ctx.newPage();
    const shot = async (view: string) => {
      await settle(page);
      const file = `${OUT}/${view}-${size.name}.png`;
      await page.screenshot({ path: file });
      console.info('wrote', file);
    };

    await unlock(page, BASE + '/', true);
    // One synthetic trusted person, so Help now shows where alerts go.
    await btn(page, /Help now/).click();
    await btn(page, /Add at least one trusted person|Alerts go to/).click();
    await page.getByLabel('Name').fill('Test User 01');
    await page.getByLabel('Phone').fill('0900000000');
    await btn(page, 'Add a person').click();
    await back(page, 2);
    await shot('1-home');

    await btn(page, /Help now/).click();
    await shot('2-help-now');
    await btn(page, /Find a safe place/).click();
    await shot('3-find-a-safe-place');
    await back(page, 2);

    await btn(page, /Talk to Hewan/).click();
    await page.getByLabel('Write to Hewan…').fill('he has a knife');
    await page.getByLabel('Write to Hewan…').press('Enter');
    await page.getByText('You may be in danger').waitFor();
    await shot('4-hewan-danger');
    await back(page);

    await btn(page, /Keep it safe/).click();
    await shot('5-safe-box');
    await back(page);

    await btn(page, 'Learn game').click();
    await btn(page, 'Level 1').click();
    await shot('6-learn-level');

    // The certificate needs all 5 levels: ?demo=1 shows the judges' shortcut.
    await unlock(page, BASE + '/?demo=1', false);
    await btn(page, 'Learn game').click();
    await btn(page, /Demo: mark all 5 levels done/).click();
    await page.getByText('Congratulations!').waitFor();
    await page.waitForTimeout(1200);
    await shot('7-certificate');
    await ctx.close();
  }
  await browser.close();
}

run().catch((e) => { console.error(e); process.exit(1); });
