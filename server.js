require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;
if (process.env.NODE_ENV === "production" && (!ADMIN_TOKEN || ADMIN_TOKEN.length < 32)) {
  throw new Error("Set a strong ADMIN_TOKEN (at least 32 characters) in production.");
}

app.disable("x-powered-by");
app.set("trust proxy", 1); // Required behind common HTTPS hosting proxies.
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 40, standardHeaders: true, legacyHeaders: false }));

const publicDir = __dirname;
app.use(express.static(publicDir, { maxAge: process.env.NODE_ENV === "production" ? "1h" : 0 }));

const adSettings = {
  header: { enabled: false },
  inline: { enabled: false },
  footer: { enabled: false }
};
const platforms = {
  facebook: ["facebook.com", "fb.watch"],
  youtube: ["youtube.com", "youtu.be"],
  tiktok: ["tiktok.com"]
};

function validPlatformUrl(platform, value) {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase().replace(/^www\\./, "");
    return platforms[platform].some(domain => host === domain || host.endsWith("." + domain));
  } catch { return false; }
}

app.get("/api/config", (_req, res) => {
  res.json({ siteName: process.env.SITE_NAME || "Media Downloader", ads: adSettings });
});

app.post("/api/resolve", (req, res) => {
  const { platform, url, kind } = req.body || {};
  if (!Object.hasOwn(platforms, platform)) return res.status(400).json({ error: "Select Facebook, YouTube, or TikTok." });
  if (typeof url !== "string" || url.length > 2048 || !validPlatformUrl(platform, url)) {
    return res.status(400).json({ error: "Enter a valid HTTPS link for the selected platform." });
  }
  if (!["video", "audio"].includes(kind)) return res.status(400).json({ error: "Select video or audio." });

  // Safe integration boundary: no scraping, DRM bypass, private-content access,
  // or downloading from platforms without authorization.
  return res.status(501).json({
    code: "AUTHORIZED_PROVIDER_REQUIRED",
    message: "The link format is valid. To show real quality options, the site owner must connect an official or otherwise authorized provider for content the visitor is entitled to download.",
    options: []
  });
});

function requireAdmin(req, res, next) {
  if (!ADMIN_TOKEN || req.get("x-admin-token") !== ADMIN_TOKEN) return res.status(401).json({ error: "Unauthorized. Check the admin token." });
  next();
}
app.get("/api/admin/ads", requireAdmin, (_req, res) => res.json(adSettings));
app.put("/api/admin/ads", requireAdmin, (req, res) => {
  for (const slot of ["header", "inline", "footer"]) {
    if (typeof req.body?.[slot]?.enabled === "boolean") adSettings[slot].enabled = req.body[slot].enabled;
  }
  res.json({ ok: true, ads: adSettings, note: "Settings are in memory and reset when the server restarts." });
});

app.get("/", (_req, res) => res.sendFile(path.join(publicDir, "index.html")));
app.get("/admin", (_req, res) => res.sendFile(path.join(publicDir, "admin.html")));
app.use((req, res) => {
  if (req.path.startsWith("/api/")) return res.status(404).json({ error: "API endpoint not found." });
  res.status(404).sendFile(path.join(publicDir, "404.html"));
});

app.listen(PORT, () => console.log(`Website running on port ${PORT}`));
