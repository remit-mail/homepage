// Downloads the pictures of Remit into public/pictures, so visitors get them from our own site and git holds none.
// They are the assets of the GitHub release named here; npm-scripts/take-pictures.mjs makes them.
import { mkdir, writeFile } from "node:fs/promises";

const RELEASE = "https://github.com/remit-mail/homepage/releases/download/pictures-1";
const FILES = ["inbox-computer", "inbox-phone", "calendar-computer", "calendar-phone", "warning-phone"].flatMap(
  (name) => [`${name}-light.webp`, `${name}-dark.webp`],
);

const folder = new URL("../public/pictures/", import.meta.url);
await mkdir(folder, { recursive: true });
await Promise.all(
  FILES.map(async (file) => {
    const response = await fetch(`${RELEASE}/${file}`);
    if (!response.ok) throw new Error(`${response.url} answered ${response.status}`);
    await writeFile(new URL(file, folder), Buffer.from(await response.arrayBuffer()));
  }),
);
