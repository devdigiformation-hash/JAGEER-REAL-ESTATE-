import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const MEDIA_ROOT = path.join(ROOT, "public", "media", "jageer");

const SCENES = [
  {
    id: "scene-01-office",
    title: "Jageer Real Estate Office Walkthrough",
    chapter: "01",
    matchPrefix: "Jageer_Real_Estate_office",
    posterTime: "00:00:00.20",
    fps: 24,
    width: 1280,
    height: 720,
    webpQuality: 58,
    alt: "Jageer Real Estate storefront with gold roofline emblem and dark green illuminated interior",
  },
  {
    id: "scene-02-viewing",
    title: "Private Property Viewing Tour",
    chapter: "02",
    matchPrefix: "Real_estate_property_tour",
    posterTime: "00:00:00.50",
    fps: 24,
    width: 1280,
    height: 720,
    webpQuality: 58,
    alt: "Jageer Real Estate advisor in dark green suit touring a two-story modern Pakistani residence with a client",
  },
  {
    id: "scene-03-handover",
    title: "Consultation & Key Handover",
    chapter: "03",
    matchPrefix: "Real_estate_commercial_video",
    posterTime: "00:00:05.00",
    fps: 24,
    width: 1280,
    height: 720,
    webpQuality: 60,
    alt: "Jageer Real Estate advisor reviewing documents and handing over keys in front of the branded office wall logo",
  },
];

function findMp4ByPrefix(prefix) {
  const entries = fs.readdirSync(ROOT);
  const match = entries.find(
    (name) => name.startsWith(prefix) && name.toLowerCase().endsWith(".mp4"),
  );
  if (!match) {
    throw new Error(`Missing source MP4 starting with "${prefix}" in ${ROOT}`);
  }
  return path.join(ROOT, match);
}

function run() {
  fs.mkdirSync(MEDIA_ROOT, { recursive: true });
  const globalManifest = {
    version: 1,
    generatedAt: new Date().toISOString(),
    provenance: "User-supplied Jageer Real Estate 10s 1080p 24fps Google Flow clips",
    scenes: [],
  };

  for (const scene of SCENES) {
    const srcMp4 = findMp4ByPrefix(scene.matchPrefix);
    const outDir = path.join(MEDIA_ROOT, scene.id);
    const framesDir = path.join(outDir, "frames");
    fs.mkdirSync(framesDir, { recursive: true });

    const destMp4 = path.join(outDir, "source.mp4");
    if (!fs.existsSync(destMp4)) {
      fs.copyFileSync(srcMp4, destMp4);
    }

    const posterPath = path.join(outDir, "poster.jpg");
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-v",
        "error",
        "-ss",
        scene.posterTime,
        "-i",
        srcMp4,
        "-frames:v",
        "1",
        "-vf",
        `scale=${scene.width}:${scene.height}`,
        "-q:v",
        "3",
        posterPath,
      ],
      { stdio: "inherit" },
    );

    // Clean existing frames before re-extracting
    for (const f of fs.readdirSync(framesDir)) {
      if (f.endsWith(".webp")) fs.unlinkSync(path.join(framesDir, f));
    }

    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-v",
        "error",
        "-i",
        srcMp4,
        "-vf",
        `fps=${scene.fps},scale=${scene.width}:${scene.height}`,
        "-c:v",
        "libwebp",
        "-quality",
        String(scene.webpQuality),
        "-compression_level",
        "3",
        path.join(framesDir, "frame-%03d.webp"),
      ],
      { stdio: "inherit" },
    );

    const frameFiles = fs
      .readdirSync(framesDir)
      .filter((f) => /^frame-\d+\.webp$/.test(f))
      .sort();

    let bytes = 0;
    for (const f of frameFiles) {
      bytes += fs.statSync(path.join(framesDir, f)).size;
    }

    const sceneManifest = {
      id: scene.id,
      chapter: scene.chapter,
      title: scene.title,
      alt: scene.alt,
      durationSeconds: 10,
      fps: scene.fps,
      frameCount: frameFiles.length,
      width: scene.width,
      height: scene.height,
      poster: `/media/jageer/${scene.id}/poster.jpg`,
      video: `/media/jageer/${scene.id}/source.mp4`,
      framePattern: `/media/jageer/${scene.id}/frames/frame-{index}.webp`,
      frames: frameFiles.map((f) => `/media/jageer/${scene.id}/frames/${f}`),
      totalFrameBytes: bytes,
    };

    fs.writeFileSync(
      path.join(outDir, "manifest.json"),
      JSON.stringify(sceneManifest, null, 2),
    );
    globalManifest.scenes.push(sceneManifest);
    console.log(
      `Extracted ${scene.id}: ${frameFiles.length} frames, ${(bytes / 1048576).toFixed(2)} MB`,
    );
  }

  fs.writeFileSync(
    path.join(MEDIA_ROOT, "manifest.json"),
    JSON.stringify(globalManifest, null, 2),
  );
  console.log("Wrote global manifest.json");
}

run();
