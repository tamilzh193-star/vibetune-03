const express = require("express");
const cors = require("cors");
const { createProxyMiddleware, fixRequestBody } = require("http-proxy-middleware");

const app = express();
const rateLimit = require("express-rate-limit");

// --- RATE LIMITER CONFIGURATION ---
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute window
  max: 200, // Limit each IP to 200 requests per minute for demo purposes
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: true, // Also include legacy `X-RateLimit-*` headers
  handler: (req, res, next, options) => {
    console.log("\x1b[41m\x1b[37m %s \x1b[0m", `🚨 RATE LIMIT EXCEEDED: ${req.ip} -> ${req.originalUrl}`);
    res.status(options.statusCode).json(options.message);
  },
  message: {
    status: 429,
    error: "Too Many Requests",
    message: "You've exceeded the request limit. Please slow down!",
    powerBy: "VibeTune-Rate-Limiter"
  }
});

app.use(cors());
// Apply the rate limiter to all requests
app.use(limiter);

// Visibility Middleware: Logs request count to console for the presenter
app.use((req, res, next) => {
  if (req.rateLimit) {
    console.log(`\x1b[36m[RateLimit Monitor]\x1b[0m ${req.method} ${req.url} | Hits: ${req.rateLimit.used}/${req.rateLimit.limit} | Remaining: ${req.rateLimit.remaining}`);
  }
  next();
});

// Re-enable json parsing for the gateway so requests don't hang, but use fixRequestBody for the middleware.
app.use(express.json());

// 🔥 MUSIC SERVICE (Uploads stream multipart)
app.use("/music", (req, res, next) => {
  console.log("➡️ Incoming:", req.url);
  next();
});
app.use("/music", createProxyMiddleware({
  target: "http://music-service:4002",
  changeOrigin: true,
  pathRewrite: {
    "^/music": ""
  }
}));

// 🔥 USER SERVICE
app.use("/users", createProxyMiddleware({
  target: "http://user-service:4001",
  changeOrigin: true,
  onProxyReq: fixRequestBody,
  pathRewrite: {
    "^/users": ""
  }
}));

// 🔥 PLAYLIST SERVICE
app.use("/playlists", createProxyMiddleware({
  target: "http://playlist-service:4003",
  changeOrigin: true,
  onProxyReq: fixRequestBody,
  pathRewrite: {
    "^/playlists": ""
  }
}));

// 🔥 SOCIAL SERVICE
app.use("/social", createProxyMiddleware({
  target: "http://social-service:4004",
  changeOrigin: true,
  onProxyReq: fixRequestBody,
  pathRewrite: {
    "^/social": ""
  }
}));

// 🔥 URL SHORTENER SERVICE
app.use("/url", createProxyMiddleware({
  target: "http://url-shortener-service:4006",
  changeOrigin: true,
  onProxyReq: fixRequestBody,
  pathRewrite: {
    "^/url": ""
  }
}));

// 🔥 NOTIFICATION SERVICE
app.use("/notifications", createProxyMiddleware({
  target: "http://notification-service:4005",
  changeOrigin: true,
  pathRewrite: {
    "^/notifications": ""
  }
}));

app.listen(4000, () => {
  console.log("🚀 API Gateway running on port 4000");
});