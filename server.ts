import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import zlib from "zlib";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MAX_CACHE_ITEMS = 120;
const ttsCache = new Map<string, string>();

const ttsAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

interface VoiceProfile {
  voiceName: "Puck" | "Charon" | "Kore" | "Fenrir" | "Zephyr";
  style: string;
}

const SPEAKER_PROFILES: Record<string, VoiceProfile> = {
  vynnyk: {
    voiceName: "Puck",
    style:
      "Ukrainian theatrical pop-star baritone, dramatic, charming, slightly glamorous and expressive.",
  },
  zelia: {
    voiceName: "Fenrir",
    style:
      "Witty Ukrainian comedian and quick-thinking negotiator, warm, sarcastic, lively timing.",
  },
  villain: {
    voiceName: "Charon",
    style:
      "Pompous clumsy cartoon spy villain speaking Ukrainian with exaggerated self-importance and comic grumbling.",
  },
  galya: {
    voiceName: "Kore",
    style:
      "Feisty, warm, energetic Ukrainian grandmother speaking lively village Ukrainian with sharp humor.",
  },
  cat: {
    voiceName: "Zephyr",
    style:
      "Deadpan philosophical cartoon cat speaking Ukrainian slowly with dry amusement.",
  },
  liuda: {
    voiceName: "Kore",
    style:
      "Confident, witty Ukrainian village shopkeeper speaking briskly with dry marketplace humor.",
  },
  pigeon: {
    voiceName: "Puck",
    style:
      "Comically pompous streetwise guard pigeon speaking clipped, cheeky Ukrainian.",
  },
  petro: {
    voiceName: "Charon",
    style:
      "Very sleepy, yawning Ukrainian night watchman speaking slowly with cozy village humor.",
  },
  frog: {
    voiceName: "Zephyr",
    style:
      "Deep, calm, overly philosophical swamp frog speaking meditative Ukrainian with dry wit.",
  },
  robot: {
    voiceName: "Puck",
    style:
      "Bureaucratically polite robotic turnstile speaking brisk, metallic, clipped Ukrainian announcements.",
  },
  narrator: {
    voiceName: "Zephyr",
    style:
      "Classic 90s Space Quest sarcastic adventure game narrator speaking expressive, ironic Ukrainian.",
  },
};

function cacheSet(key: string, value: string): void {
  if (ttsCache.size >= MAX_CACHE_ITEMS) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) {
      ttsCache.delete(oldestKey);
    }
  }
  ttsCache.set(key, value);
}

function buildCrc32Table(): Uint32Array {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c;
  }
  return table;
}

const CRC32_TABLE = buildCrc32Table();

function crc32(buf: Buffer): number {
  let c = -1;
  for (let i = 0; i < buf.length; i++) {
    c = (c >>> 8) ^ CRC32_TABLE[(c ^ buf[i]) & 0xff];
  }
  return (c ^ -1) >>> 0;
}

function collectProjectFiles(rootDir: string, currentDir = rootDir): Array<{ relPath: string; fullPath: string }> {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  const results: Array<{ relPath: string; fullPath: string }> = [];
  const skipDirs = new Set(["node_modules", "dist", "dev-dist", "build", ".git", ".aistudio", "android", "coverage"]);

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    const relPath = path.relative(rootDir, fullPath).split(path.sep).join("/");
    if (entry.isDirectory()) {
      if (skipDirs.has(entry.name)) continue;
      results.push(...collectProjectFiles(rootDir, fullPath));
    } else if (entry.isFile()) {
      if (entry.name.startsWith(".env") && entry.name !== ".env.example") continue;
      if (entry.name.endsWith(".log") || entry.name === ".DS_Store") continue;
      results.push({ relPath, fullPath });
    }
  }
  return results;
}

function createProjectZipBuffer(rootDir: string): Buffer {
  const files = collectProjectFiles(rootDir);
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const file of files) {
    const raw = fs.readFileSync(file.fullPath);
    const deflated = zlib.deflateRawSync(raw, { level: 6 });
    const nameBuf = Buffer.from(file.relPath, "utf8");
    const checksum = crc32(raw);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(8, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0x598e, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(deflated.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, deflated);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x598e, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(deflated.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + deflated.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, eocd]);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      ttsConfigured: Boolean(ttsAi),
    });
  });

  app.get("/api/export-zip", (_req, res) => {
    try {
      const zipBuffer = createProjectZipBuffer(__dirname);
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", 'attachment; filename="Blackout-Quest.zip"');
      res.setHeader("Content-Length", String(zipBuffer.length));
      res.setHeader("Cache-Control", "no-store");
      res.send(zipBuffer);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to export project archive";
      res.status(500).json({ error: message });
    }
  });

  app.post("/api/tts", async (req, res) => {
    const rawText = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    const speakerId =
      typeof req.body?.speaker === "string" ? req.body.speaker.trim() : "narrator";

    if (!rawText) {
      res.status(400).json({ error: "Text is required" });
      return;
    }

    const cleanText = rawText.slice(0, 420);
    const cacheKey = `${speakerId}::${cleanText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: "audio/wav", cached: true });
      return;
    }

    if (!ttsAi) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured on the server",
      });
      return;
    }

    const profile = SPEAKER_PROFILES[speakerId] ?? SPEAKER_PROFILES.narrator;

    try {
      const response = await ttsAi.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: profile.style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: profile.voiceName },
            },
          },
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.[0];
      const base64Audio = part?.inlineData?.data;
      const mimeType = part?.inlineData?.mimeType || "audio/wav";

      if (!base64Audio) {
        res.status(502).json({ error: "No audio returned by TTS model" });
        return;
      }

      cacheSet(cacheKey, base64Audio);
      res.json({ audioBase64: base64Audio, mimeType, cached: false });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to synthesize speech";
      console.error("TTS error:", message);
      res.status(500).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Blackout Quest server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
