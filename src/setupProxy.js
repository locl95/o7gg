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
};
