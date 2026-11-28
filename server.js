require("dotenv").config();
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const port = process.env.PORT || 3000;
const uploadDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 12 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    const ok = allowed.includes(file.mimetype);
    cb(ok ? null : new Error("Sila muat naik JPG, PNG atau WebP sahaja."), ok);
  }
});

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    providerConfigured: Boolean(process.env.RUNWAY_API_KEY),
    provider: "Runway",
    maxDirectDuration: 10
  });
});

app.post("/api/generate", upload.single("image"), async (req, res) => {
  const file = req.file;
  try {
    if (!process.env.RUNWAY_API_KEY) {
      return res.status(503).json({
        error: "Runway API key belum dipasang. Masukkan RUNWAY_API_KEY dalam Railway Variables."
      });
    }
    if (!file) return res.status(400).json({ error: "Sila upload gambar produk." });

    const duration = Number(req.body.duration || 10);
    if (duration !== 10) {
      return res.status(400).json({
        error: "Integrasi starter ini hanya menghantar satu klip 10 saat. 15/20 saat perlukan gabungan klip yang belum dibina."
      });
    }

    const prompt = String(req.body.prompt || "").slice(0, 5000);
    if (!prompt.trim()) return res.status(400).json({ error: "Prompt video diperlukan." });

    const imageData = "data:" + file.mimetype + ";base64," +
      fs.readFileSync(file.path).toString("base64");

    const response = await fetch(
      (process.env.RUNWAY_API_BASE || "https://api.dev.runwayml.com") + "/v1/image_to_video",
      {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + process.env.RUNWAY_API_KEY,
          "X-Runway-Version": process.env.RUNWAY_API_VERSION || "2024-11-06",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: req.body.model || "gen4_turbo",
          promptImage: imageData,
          promptText: prompt,
          ratio: req.body.ratio || "720:1280",
          duration: 10
        })
      }
    );

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      return res.status(response.status).json({
        error: result.error || result.message || "Runway gagal menerima permintaan."
      });
    }
    res.json({ taskId: result.id, status: result.status || "PENDING", provider: "Runway" });
  } catch (error) {
    res.status(500).json({ error: error.message || "Ralat server." });
  } finally {
    if (file && fs.existsSync(file.path)) fs.unlinkSync(file.path);
  }
});

app.get("/api/tasks/:id", async (req, res) => {
  if (!process.env.RUNWAY_API_KEY) {
    return res.status(503).json({ error: "Runway API key belum dipasang." });
  }
  try {
    const response = await fetch(
      (process.env.RUNWAY_API_BASE || "https://api.dev.runwayml.com") +
        "/v1/tasks/" + encodeURIComponent(req.params.id),
      {
        headers: {
          "Authorization": "Bearer " + process.env.RUNWAY_API_KEY,
          "X-Runway-Version": process.env.RUNWAY_API_VERSION || "2024-11-06"
        }
      }
    );
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      return res.status(response.status).json({
        error: result.error || result.message || "Gagal menyemak status task."
      });
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.use((error, _req, res, _next) => {
  res.status(400).json({ error: error.message || "Permintaan tidak sah." });
});

app.listen(port, () => console.log("Anis.AI running on port " + port));
