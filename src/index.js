/** Mien Wien Plien: stuurt www door naar het hoofddomein en laat de rest over aan de map public. */
const HOOFDDOMEIN = 'mienwienplien.com';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.toLowerCase() === 'www.' + HOOFDDOMEIN) {
      return Response.redirect('https://' + HOOFDDOMEIN + url.pathname + url.search, 301);
    }
    return env.ASSETS.fetch(request);
  },
};
