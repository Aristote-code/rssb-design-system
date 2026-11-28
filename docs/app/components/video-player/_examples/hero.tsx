"use client";
import { VideoPlayer } from "@/registry/ui/video-player";

/* A tutorial for members: how to filter claims, with captions in three languages. */
export function Tutorial() {
  return (
    <VideoPlayer
      title="How to filter your claims"
      src={[
        { src: "/announcement/claims-filter.webm", type: "video/webm" },
        { src: "/announcement/claims-filter.mp4", type: "video/mp4" },
      ]}
      poster="/announcement/claims-filter.png"
      aspect="screen"
      captions={[
        { src: "/video-player/claims-filter.en.vtt", srclang: "en", label: "English", default: true },
        { src: "/video-player/claims-filter.rw.vtt", srclang: "rw", label: "Kinyarwanda" },
        { src: "/video-player/claims-filter.fr.vtt", srclang: "fr", label: "Français" },
      ]}
    />
  );
}
