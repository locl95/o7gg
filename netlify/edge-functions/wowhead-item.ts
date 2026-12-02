import {
  parseWowheadItem,
  type WowheadItem,
} from "../../src/utils/wowheadItem.ts";

const ITEM_PATH = /^\/wowhead-item\/(classic|tbc|forever)\/(\d+)$/;
const NO_STORE = { "Cache-Control": "no-store" };

const json = (body: unknown, status: number, headers: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });

const cachedFor = (seconds: number) => ({
  "Cache-Control": "public, max-age=86400",
  "Netlify-CDN-Cache-Control": `public, s-maxage=${seconds}, durable`,
});

const itemResponse = (item: WowheadItem | undefined) =>
  item
    ? json(item, 200, cachedFor(31536000))
    : json({ error: "Item not found" }, 404, cachedFor(86400));

const lookUp = async (env: string, itemId: string) => {
  // Wowhead rejects both browser and empty user agents but accepts this one.
  const upstream = await fetch(
    `https://www.wowhead.com/${env}/item=${itemId}&xml`,
    { headers: { "User-Agent": "Mozilla/5.0" } }
  ).catch(() => undefined);
  return upstream?.ok
    ? itemResponse(parseWowheadItem(await upstream.text()))
    : json({ error: "Wowhead unavailable" }, 502, NO_STORE);
};

export default (request: Request) => {
  const match = new URL(request.url).pathname.match(ITEM_PATH);
  return match
    ? lookUp(match[1], match[2])
    : json({ error: "Invalid item" }, 400, NO_STORE);
};

export const config = { path: "/wowhead-item/*", cache: "manual" };
