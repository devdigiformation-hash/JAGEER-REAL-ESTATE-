import fs from "node:fs";
import path from "node:path";
import { requireStaffPageSession } from "@/lib/auth/guards";
import { AdminShell } from "@/components/admin/AdminShell";
import { BRAND } from "@/lib/constants/brand";

export const dynamic = "force-dynamic";

interface ManifestScene {
  id: string;
  chapter: string;
  title: string;
  frameCount: number;
  fps: number;
  width: number;
  height: number;
  poster: string;
  video: string;
  totalFrameBytes: number;
}

export default async function AdminMediaPage() {
  const session = await requireStaffPageSession("/admin/media");
  const manifestPath = path.join(
    process.cwd(),
    "public",
    "media",
    "jageer",
    "manifest.json",
  );

  let scenes: ManifestScene[] = [];
  let generatedAt = "";
  if (fs.existsSync(manifestPath)) {
    const parsed = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
      generatedAt: string;
      scenes: ManifestScene[];
    };
    scenes = parsed.scenes || [];
    generatedAt = parsed.generatedAt || "";
  }

  return (
    <AdminShell
      userName={session.name}
      userRole={session.role}
      title="Brand & Cinematic Media Manifest"
      subtitle="Approved logo variants and sequential 24fps WebP frame assets extracted from supplied clips."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-6 rounded-3xl border border-[#113222]/12 bg-white p-6">
          <img
            src={BRAND.logos.mark}
            alt="Approved Jageer Real Estate Logo"
            className="h-16 w-auto rounded-xl bg-[#F7F5EF] p-2"
          />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#85652D]">
              Authoritative Brand Logo
            </p>
            <p className="mt-1 text-sm text-[#17211D]">
              Preserved from user-supplied source (`{BRAND.logos.source}`). Manifest updated:{" "}
              {generatedAt ? new Date(generatedAt).toLocaleString("en-PK") : "N/A"}
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {scenes.map((sc) => (
            <div
              key={sc.id}
              className="overflow-hidden rounded-3xl border border-[#113222]/12 bg-white shadow-sm"
            >
              <img
                src={sc.poster}
                alt={sc.title}
                className="aspect-video w-full object-cover"
              />
              <div className="space-y-1.5 p-5 text-xs">
                <p className="font-bold uppercase tracking-wider text-[#85652D]">
                  Chapter {sc.chapter} · {sc.id}
                </p>
                <h2 className="font-display text-lg font-bold text-[#113222]">
                  {sc.title}
                </h2>
                <p className="text-[#4D5C55]">
                  {sc.frameCount} WebP frames @ {sc.fps}fps ({sc.width}×{sc.height})
                </p>
                <p className="font-semibold text-[#113222]">
                  Size: {(sc.totalFrameBytes / 1048576).toFixed(2)} MB
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
