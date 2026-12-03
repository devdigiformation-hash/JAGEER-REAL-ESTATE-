export interface SceneDefinition {
  id: "scene-01-office" | "scene-02-viewing" | "scene-03-handover";
  chapter: string;
  label: string;
  title: string;
  subtitle: string;
  description: string;
  durationSeconds: number;
  fps: number;
  width: number;
  height: number;
  poster: string;
  video: string;
  alt: string;
}

export const CINEMATIC_SCENES: Record<SceneDefinition["id"], SceneDefinition> = {
  "scene-01-office": {
    id: "scene-01-office",
    chapter: "Chapter 01",
    label: "Jageer Advisory Hub",
    title: "Modern Real Estate Advisory Across Pakistan",
    subtitle: "Buy · Sell · Rent · Plots · Homes · Commercial",
    description:
      "Step inside Jageer Real Estate — a concept advisory experience bringing transparent pricing, verified documentation checks, and guided tours across Lahore, Islamabad, Rawalpindi, Karachi, and Multan.",
    durationSeconds: 10,
    fps: 24,
    width: 1920,
    height: 1080,
    poster: "/media/jageer/scene-01-office/poster.jpg",
    video: "/media/jageer/scene-01-office/playback.mp4",
    alt: "Jageer Real Estate dark green and gold storefront transitioning smoothly into the marble reception and client consultation lounge",
  },
  "scene-02-viewing": {
    id: "scene-02-viewing",
    chapter: "Chapter 02",
    label: "Guided Property Tours",
    title: "Walk Every Space With Dedicated Guidance",
    subtitle: "In-person viewings tailored to your shortlist",
    description:
      "From exterior elevation and driveway access to kitchens, daylight lounges, and garden views — explore every detail alongside an assigned property advisor before making an offer.",
    durationSeconds: 10,
    fps: 24,
    width: 1920,
    height: 1080,
    poster: "/media/jageer/scene-02-viewing/poster.jpg",
    video: "/media/jageer/scene-02-viewing/playback.mp4",
    alt: "Jageer Real Estate advisor in dark green suit guiding a male client through a two-story stone facade house, kitchen, and garden lounge",
  },
  "scene-03-handover": {
    id: "scene-03-handover",
    chapter: "Chapter 03",
    label: "Consultation & Handover",
    title: "Structured Documentation to Key Handover",
    subtitle: "Illustrative agency workflow from enquiry to handover",
    description:
      "Review files in our consultation lounge, track appointment notes and negotiation milestones clearly, and celebrate key handover with full transparency on every step.",
    durationSeconds: 10,
    fps: 24,
    width: 1920,
    height: 1080,
    poster: "/media/jageer/scene-03-handover/poster.jpg",
    video: "/media/jageer/scene-03-handover/playback.mp4",
    alt: "Jageer Real Estate advisor and client reviewing documents at a marble conference table, completing key handover, and shaking hands in front of the branded wall logo",
  },
};
