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

// `ready` is text the screen shows once it has loaded.
const pictures = [
  { name: "inbox-computer", story: "playground-shipped-mail-shell--default", device: computer, ready: "1 message" },
  { name: "inbox-phone", story: "playground-shipped-mail-unified-inbox--phone", device: phone, ready: "Q3 planning" },
  { name: "calendar-computer", story: "calendar-screen--idle", device: computer, ready: "Roadmap review" },
  { name: "calendar-phone", story: "calendar-screen--phone-day", device: phone, ready: "Roadmap review" },
  { name: "warning-phone", story: "mail-spam-rescue--warn-phishing", device: phone, ready: "redelivery fee" },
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
  await page.getByText(ready).first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  // The story's own clicks and the last requests come after its text.
  await page.waitForTimeout(1500);
  const file = `${folder}${name}-${mode}.webp`;
  await sharp(await page.screenshot())
    .webp({ quality: 88 })
    .toFile(file);
  console.log(file);
  await context.close();
};

for (const mode of ["light", "dark"]) await Promise.all(pictures.map((picture) => take(picture, mode)));
await browser.close();
