const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = (app) => {
  app.use(
    "/modelviewer",
    createProxyMiddleware({
      target: "https://wow.zamimg.com",
      changeOrigin: true,
      onProxyReq: (proxyReq) => {
        proxyReq.removeHeader("origin");
        proxyReq.removeHeader("referer");
      },
    })
  );
  app.get(
    /^\/wowhead-item\/(classic|tbc|forever)\/(\d+)$/,
    async (req, res) => {
      const upstream = await fetch(
        `https://www.wowhead.com/${req.params[0]}/item=${req.params[1]}&xml`,
        { headers: { "User-Agent": "Mozilla/5.0" } }
      ).catch(() => undefined);
      const xml = upstream?.ok ? await upstream.text() : undefined;
      const displayId = xml?.match(/<icon displayId="(\d+)"/)?.[1];
      const inventoryType = xml?.match(/<inventorySlot id="(\d+)"/)?.[1];
      if (displayId && inventoryType) {
        res.json({
          displayId: Number(displayId),
          inventoryType: Number(inventoryType),
        });
      } else {
        res.sendStatus(xml === undefined ? 502 : 404);
      }
    }
  );
};
