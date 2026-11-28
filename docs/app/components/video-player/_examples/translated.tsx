"use client";
import { VideoPlayer } from "@/registry/ui/video-player";

/* Kinyarwanda: the controls' names and the captions come in the member's language. */
export function Translated() {
  return (
    <div lang="rw">
      <VideoPlayer
        title="Uko wayungurura ubusabe bwawe"
        src="/announcement/claims-filter.mp4"
        poster="/announcement/claims-filter.png"
        aspect="screen"
        captions={[{ src: "/video-player/claims-filter.rw.vtt", srclang: "rw", label: "Kinyarwanda", default: true }]}
        text={{ play: "Tangira", pause: "Hagarara", replay: "Ongera urebe", mute: "Funga ijwi", unmute: "Fungura ijwi", captions: "Inyandiko", fullscreen: "Ecran yose", exitFullscreen: "Sohoka muri ecran yose", seek: "Shakisha", position: (c, t) => `${c} kuri ${t}` }}
      />
    </div>
  );
}
