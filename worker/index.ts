// Keeps the two endpoints your current Worker already has; everything else is the website.
export default {
  async fetch(request: Request, env: { ASSETS: { fetch(r: Request): Promise<Response> } }) {
    const { pathname } = new URL(request.url);
    if (pathname === "/message") return new Response("Hello from Sven's website!");
    if (pathname === "/random") return new Response(crypto.randomUUID());
    return env.ASSETS.fetch(request);
  },
};
