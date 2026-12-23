// Runs only once the site has its domain. The site answers on SITE_HOSTNAME over https; every other address goes there.
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  SITE_HOSTNAME: string;
}

export default {
  fetch(request: Request, env: Env): Response | Promise<Response> {
    const url = new URL(request.url);
    if (url.origin === `https://${env.SITE_HOSTNAME}`) return env.ASSETS.fetch(request);
    return Response.redirect(`https://${env.SITE_HOSTNAME}${url.pathname}${url.search}`, 301);
  },
};
