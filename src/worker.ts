// Runs only once the site has its domain. The site answers on SITE_HOSTNAME over https; every other address goes there.
// Below /reader/ it also serves the reader's manual, which GitHub Pages builds and serves at remit-mail.github.io/reader/.
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  SITE_HOSTNAME: string;
}

const MANUAL_ORIGIN = "https://remit-mail.github.io";
const MANUAL = /^\/reader(\/((getting-started|architecture|operations|security|contributing)(\/.*)?)?)?$/;

const MANUAL_HEADERS = {
  "Content-Security-Policy":
    "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  // no-transform keeps Cloudflare from turning the example addresses in the manual into a script.
  "Cache-Control": "max-age=600, no-transform",
};

async function manual(request: Request, path: string, env: Env): Promise<Response> {
  // A request of its own, so the visitor's cookies and other headers stay here.
  const upstream = await fetch(`${MANUAL_ORIGIN}${path}`, { method: request.method, redirect: "manual" });
  if (upstream.status === 200) {
    const type = upstream.headers.get("Content-Type") ?? "text/html; charset=utf-8";
    return new Response(upstream.body, { headers: { ...MANUAL_HEADERS, "Content-Type": type } });
  }
  if (upstream.status === 301) {
    const to = new URL(upstream.headers.get("Location") ?? "", MANUAL_ORIGIN);
    if (to.origin === MANUAL_ORIGIN && MANUAL.test(to.pathname)) {
      return Response.redirect(`https://${env.SITE_HOSTNAME}${to.pathname}`, 301);
    }
  }
  if (upstream.status === 404) return env.ASSETS.fetch(request);
  return new Response("The manual is not available right now.", { status: 502 });
}

export default {
  fetch(request: Request, env: Env): Response | Promise<Response> {
    const url = new URL(request.url);
    if (url.origin !== `https://${env.SITE_HOSTNAME}`) {
      return Response.redirect(`https://${env.SITE_HOSTNAME}${url.pathname}${url.search}`, 301);
    }
    if (MANUAL.test(url.pathname) && (request.method === "GET" || request.method === "HEAD")) {
      return manual(request, url.pathname, env);
    }
    return env.ASSETS.fetch(request);
  },
};
