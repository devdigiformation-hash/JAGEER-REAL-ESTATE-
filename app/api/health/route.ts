import { NextResponse } from "next/server";
import { getPool, isDatabaseConfigured } from "@/lib/db";
import fs from "node:fs";
import path from "node:path";

export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  let dbReachable = false;

  if (dbConfigured) {
    try {
      await getPool().query("SELECT 1");
      dbReachable = true;
    } catch {
      dbReachable = false;
    }
  }

  const manifestPath = path.join(
    process.cwd(),
    "public",
    "media",
    "jageer",
    "manifest.json",
  );
  const mediaManifestReady = fs.existsSync(manifestPath);

  return NextResponse.json({
    ok: true,
    service: "jageer-real-estate",
    dbConfigured,
    dbReachable,
    mode: dbReachable ? "postgresql" : "demo-fallback",
    mediaManifestReady,
    timestamp: new Date().toISOString(),
  });
}
