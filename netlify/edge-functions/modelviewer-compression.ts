type EdgeContext = { next(): Promise<Response> };

const MODEL_FILE = /\/(m2|skin)\/\d+\.(m2|skin)$/;

const gzipped = (upstream: Response) => {
  const headers = new Headers(upstream.headers);
  headers.delete("Content-Length");
  headers.set("Content-Encoding", "gzip");
  headers.set("Vary", "Accept-Encoding");
  headers.set("Netlify-CDN-Cache-Control", "public, s-maxage=31536000, durable");
  return new Response(
    upstream.body!.pipeThrough(new CompressionStream("gzip")),
    { status: upstream.status, headers }
  );
};

// Wowhead serves its models uncompressed (a character body is ~29 MB) and Netlify's proxy
// doesn't compress them: gzip them on the way and let Netlify's CDN keep the compressed copy.
export default async (request: Request, context: EdgeContext) => {
  const upstream = await context.next();
  const compressible =
    upstream.ok &&
    upstream.body !== null &&
    !upstream.headers.has("Content-Encoding") &&
    MODEL_FILE.test(new URL(request.url).pathname);
  return compressible ? gzipped(upstream) : upstream;
};

export const config = { path: "/modelviewer/*", cache: "manual" };
