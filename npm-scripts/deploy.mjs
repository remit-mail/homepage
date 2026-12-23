// Workers Builds deploy step, after the build. mvhenten/cloudflare-builds-bootstrap sets the variables:
//
//   HOMEPAGE_ACCOUNT_ID         the Cloudflare account
//   CLOUDFLARE_TOFU_TOKEN       the token it mints for this project
//   HOMEPAGE_HOSTNAME           the domain the site answers on; without it this is a preview on workers.dev
//   HOMEPAGE_REDIRECT_HOSTNAME  a domain that redirects there
//   HOMEPAGE_ZONE_ID            the zone of both domains
import { spawnSync } from "node:child_process";
import { appendFileSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const need = (name) => {
  if (!process.env[name]) throw new Error(`the build variable ${name} is not set`);
  return process.env[name];
};

const env = {
  ...process.env,
  CLOUDFLARE_ACCOUNT_ID: need("HOMEPAGE_ACCOUNT_ID"),
  CLOUDFLARE_API_TOKEN: need("CLOUDFLARE_TOFU_TOKEN"),
};
const args = ["deploy"];

if (process.env.HOMEPAGE_HOSTNAME) {
  const open = readdirSync("dist").filter(
    (file) => file.endsWith(".html") && readFileSync(`dist/${file}`, "utf8").includes("[OPEN"),
  );
  if (open.length > 0) throw new Error(`an [OPEN] mark is still in ${open.join(", ")}`);

  const hostname = process.env.HOMEPAGE_HOSTNAME;
  const zone_id = need("HOMEPAGE_ZONE_ID");
  const config = {
    name: "remit-homepage",
    main: "src/worker.ts",
    compatibility_date: "2026-12-01",
    workers_dev: false,
    preview_urls: false,
    assets: { directory: "dist", binding: "ASSETS", run_worker_first: true },
    routes: [hostname, need("HOMEPAGE_REDIRECT_HOSTNAME")].map((pattern) => ({
      pattern,
      custom_domain: true,
      zone_id,
    })),
    vars: { SITE_HOSTNAME: hostname },
  };
  writeFileSync("wrangler.generated.json", JSON.stringify(config, null, 2));
  args.push("--config", "wrangler.generated.json");
} else {
  // The last rule in public/_headers covers every path.
  appendFileSync("dist/_headers", "  X-Robots-Tag: noindex\n");
}

const { status } = spawnSync("npx", ["wrangler", ...args, ...process.argv.slice(2)], { stdio: "inherit", env });
process.exitCode = status ?? 1;
