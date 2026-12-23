// Takes the pictures of Remit from its Storybook, which shows made-up mail, and writes them into public/pictures.
//
//   npx playwright install chromium
//   npm run pictures:take [storybook-url]
//
// Then publish them under a new tag and put that tag in npm-scripts/pictures.mjs:
//
//   gh release create pictures-2 --title "Pictures 2" --notes "Pictures for the homepage" public/pictures/*.webp
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const storybook = process.argv[2] ?? "https://remit-mail.github.io/reader-ui";
const folder = fileURLToPath(new URL("../public/pictures/", import.meta.url));

const computer = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };

// `ready` is what each picture is about. For an open message that is its text, which has a font of its own.
const pictures = [
  {
    name: "inbox-computer",
    story: "playground-shipped-mail-shell--default",
    device: computer,
    ready: "#storybook-root pre",
  },
  {
    name: "inbox-phone",
    story: "playground-shipped-mail-unified-inbox--phone",
    device: phone,
    ready: "text=Q3 planning",
  },
  { name: "calendar-computer", story: "calendar-screen--idle", device: computer, ready: "text=Roadmap review" },
  { name: "calendar-phone", story: "calendar-screen--phone-day", device: phone, ready: "text=Roadmap review" },
  { name: "warning-phone", story: "mail-spam-rescue--warn-phishing", device: phone, ready: "#storybook-root pre" },
];

await mkdir(folder, { recursive: true });
const browser = await chromium.launch();

const take = async ({ name, story, device, ready }, mode) => {
  const context = await browser.newContext({
    ...device,
    colorScheme: mode,
    locale: "en-GB",
    timezoneId: "Europe/Amsterdam",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto(`${storybook}/iframe.html?id=${story}&viewMode=story&globals=theme:${mode}`);
  // A story checks its own screen after its clicks and requests; a failed check never reaches "finished".
  await page.waitForFunction(() => window.__STORYBOOK_PREVIEW__?.currentRender?.phase === "finished");
  await page.locator(ready).first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  const file = `${folder}${name}-${mode}.webp`;
  await sharp(await page.screenshot())
    .webp({ quality: 88 })
    .toFile(file);
  console.log(file);
  await context.close();
};

for (const mode of ["light", "dark"]) await Promise.all(pictures.map((picture) => take(picture, mode)));
await browser.close();
