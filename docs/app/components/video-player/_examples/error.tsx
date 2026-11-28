"use client";
import { VideoPlayer } from "@/registry/ui/video-player";

/* A video that cannot load says so in the picture. */
export function ErrorState() {
  return <VideoPlayer title="How to pay with MoMo" src="data:video/webm;base64,AAAA" noSpeech />;
}
