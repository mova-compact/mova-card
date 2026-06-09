export interface Env {
  MOVA_CARD_VERSION: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({ ok: true, version: env.MOVA_CARD_VERSION });
    }

    return new Response("MOVA Card runtime placeholder", { status: 200 });
  }
};
