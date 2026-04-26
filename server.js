const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, "uploads");
const maxFileSize = 500 * 1024 * 1024; // 500 MB

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const allowedExts = new Set([".mp4", ".mov", ".m4v", ".webm", ".avi", ".mkv"]);

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase() || ".mp4";
    const safeExt = allowedExts.has(ext) ? ext : ".mp4";
    const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${safeExt}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: maxFileSize },
  fileFilter: (_, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    if (allowedExts.has(ext)) {
      cb(null, true);
      return;
    }
    cb(new Error("仅支持常见视频格式: mp4/mov/m4v/webm/avi/mkv"));
  }
});

app.use(express.static(path.join(__dirname, "public")));
app.use("/videos", express.static(uploadDir));

app.get("/api/health", (_, res) => {
  res.json({ ok: true });
});

app.post("/api/upload", (req, res) => {
  upload.single("video")(req, res, (err) => {
    if (err) {
      res.status(400).json({ error: err.message || "上传失败" });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: "请先选择一个视频文件" });
      return;
    }

    const host = `${req.protocol}://${req.get("host")}`;
    const watchUrl = `${host}/watch/${encodeURIComponent(req.file.filename)}`;

    res.json({
      message: "上传成功",
      watchUrl,
      fileName: req.file.filename
    });
  });
});

app.get("/watch/:filename", (req, res) => {
  const filename = path.basename(req.params.filename || "");
  const fullPath = path.join(uploadDir, filename);

  if (!fs.existsSync(fullPath)) {
    res.status(404).send("视频不存在或已被删除");
    return;
  }

  const videoUrl = `/videos/${encodeURIComponent(filename)}`;
  res.send(`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>视频播放</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 24px; background: #0b1020; color: #f5f7ff; }
    .wrap { max-width: 920px; margin: 0 auto; }
    h1 { font-size: 22px; margin-bottom: 16px; }
    video { width: 100%; max-height: 75vh; background: #000; border-radius: 12px; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>视频播放</h1>
    <video controls playsinline src="${videoUrl}"></video>
  </div>
</body>
</html>`);
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
  console.log(`Upload directory: ${uploadDir}`);
});
