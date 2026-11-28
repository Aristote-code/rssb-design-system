"use client";
import { VideoPlayer } from "@/registry/ui/video-player";

/* noSpeech: a silent screen recording needs no captions, so the captions button is left out. */
export function Silent() {
  return <VideoPlayer title="Where to find your statement" src="/announcement/claims-filter.mp4" poster="/announcement/claims-filter.png" aspect="screen" noSpeech />;
}
