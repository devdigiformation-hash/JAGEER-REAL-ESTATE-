import type { Metadata } from "next";
import { PolicyPageLayout } from "@/components/layout/PolicyPageLayout";

export const metadata: Metadata = { title: "Cookie Policy" };

export default function CookiesPage() {
  return (
    <PolicyPageLayout eyebrow="Session & Storage" title="Cookie Policy">
      <p>
        Jageer Real Estate uses strictly necessary, HMAC-signed{" "}
        <code>HttpOnly</code> session cookies (<code>jageer_session</code>) solely to keep signed-in users authenticated securely.
      </p>
      <h2 className="font-display text-xl font-bold text-[#113222]">
        Local Shortlist Storage
      </h2>
      <p>
        If you save favorite listings without signing in, your browser stores those listing IDs locally in <code>localStorage</code> so you can review them on the same device. No third-party advertising trackers are used.
      </p>
    </PolicyPageLayout>
  );
}
