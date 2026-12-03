"use client";

import React, { useEffect, useState } from "react";
import { Heart, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/constants/brand";

interface PropertyDetailGalleryProps {
  gallery: string[];
  title: string;
  floorPlanUrl?: string | null;
  videoTourUrl?: string | null;
}

export function PropertyDetailGallery({
  gallery,
  title,
  floorPlanUrl,
  videoTourUrl,
}: PropertyDetailGalleryProps) {
  const slides = gallery.length > 0 ? gallery : ["/media/jageer/stills/house-exterior.jpg"];
  const [activeTab, setActiveTab] = useState<"photos" | "floorplan" | "video">("photos");
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("photos")}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
            activeTab === "photos"
              ? "bg-[#113222] text-[#F7F5EF]"
              : "border border-[#113222]/20 bg-white text-[#113222]"
          }`}
        >
          Gallery ({slides.length})
        </button>
        {floorPlanUrl && (
          <button
            type="button"
            onClick={() => setActiveTab("floorplan")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              activeTab === "floorplan"
                ? "bg-[#113222] text-[#F7F5EF]"
                : "border border-[#113222]/20 bg-white text-[#113222]"
            }`}
          >
            Floor / Site Plan
          </button>
        )}
        {videoTourUrl && (
          <button
            type="button"
            onClick={() => setActiveTab("video")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              activeTab === "video"
                ? "bg-[#113222] text-[#F7F5EF]"
                : "border border-[#113222]/20 bg-white text-[#113222]"
            }`}
          >
            10s Walkthrough Clip
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#113222]/15 bg-[#081C16] shadow-md">
        {activeTab === "photos" && (
          <img
            src={slides[activeIndex] || slides[0]}
            alt={`${title} — view ${activeIndex + 1}`}
            className="aspect-[16/10] w-full object-cover"
          />
        )}
        {activeTab === "floorplan" && floorPlanUrl && (
          <img
            src={floorPlanUrl}
            alt={`${title} architectural floor plan`}
            className="aspect-[16/10] w-full bg-[#F7F5EF] object-contain p-2"
          />
        )}
        {activeTab === "video" && videoTourUrl && (
          <video
            src={videoTourUrl}
            controls
            playsInline
            preload="metadata"
            className="aspect-video w-full bg-black"
          />
        )}
      </div>

      {activeTab === "photos" && slides.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {slides.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`shrink-0 overflow-hidden rounded-xl border-2 transition ${
                idx === activeIndex ? "border-[#C69A51]" : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              <img
                src={src}
                alt={`Thumbnail ${idx + 1}`}
                className="h-16 w-24 object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface FavoriteAndWhatsAppProps {
  propertyId: string;
  listingCode: string;
  title: string;
  city: string;
  initialSaved: boolean;
  isSignedIn: boolean;
}

export function FavoriteAndWhatsAppBar({
  propertyId,
  listingCode,
  title,
  city,
  initialSaved,
  isSignedIn,
}: FavoriteAndWhatsAppProps) {
  const [saved, setSaved] = useState(initialSaved);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!isSignedIn) {
      try {
        const raw = localStorage.getItem("jageer_demo_favorites");
        if (raw) {
          const ids = JSON.parse(raw) as string[];
          setSaved(ids.includes(propertyId));
        }
      } catch {
        // ignore storage errors
      }
    }
  }, [isSignedIn, propertyId]);

  const toggleFavorite = async () => {
    if (isSignedIn) {
      try {
        const res = await fetch("/api/account/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ propertyId }),
        });
        if (res.ok) {
          const json = (await res.json()) as { saved: boolean };
          setSaved(json.saved);
          setNote(json.saved ? "Saved to your account" : "Removed from saved");
        }
      } catch {
        setNote("Could not update favorite");
      }
      return;
    }

    try {
      const raw = localStorage.getItem("jageer_demo_favorites");
      const ids: string[] = raw ? (JSON.parse(raw) as string[]) : [];
      const exists = ids.includes(propertyId);
      const next = exists ? ids.filter((id) => id !== propertyId) : [...ids, propertyId];
      localStorage.setItem("jageer_demo_favorites", JSON.stringify(next));
      setSaved(!exists);
      setNote(
        !exists
          ? "Saved locally in this browser (sign in to sync)"
          : "Removed from local favorites",
      );
    } catch {
      setNote("Browser storage unavailable");
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2.5">
        <a
          href={buildWhatsAppUrl({ listingTitle: title, listingCode, city })}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="property-whatsapp-cta"
          className="focus-ring inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1FAF54] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#199446]"
        >
          <MessageCircle className="h-4 w-4" />
          <span>WhatsApp About {listingCode}</span>
        </a>
        <button
          type="button"
          onClick={toggleFavorite}
          aria-pressed={saved}
          data-testid="favorite-toggle"
          className={`focus-ring inline-flex items-center gap-2 rounded-full border px-4 py-3 text-sm font-semibold transition ${
            saved
              ? "border-[#C69A51] bg-[#C69A51]/20 text-[#113222]"
              : "border-[#113222]/20 bg-white text-[#113222] hover:bg-[#EFECE3]"
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? "fill-[#C69A51] text-[#85652D]" : ""}`} />
          <span>{saved ? "Saved" : "Save"}</span>
        </button>
      </div>
      {note && <p className="text-xs text-[#4D5C55]">{note}</p>}
    </div>
  );
}
