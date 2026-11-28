"use client";
import { VideoPlayer } from "@/registry/ui/video-player";

/** Test fixture (not in the nav, not indexed): a captioned video, a silent one, a failing one and Kinyarwanda, one per [data-case] cell, for tests/video-player.test.mjs. */
export default function VideoPlayerFixtures() {
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Video player fixtures</h1>
      <div data-case="captioned">
        <VideoPlayer
          title="How to filter your claims"
          src={[{ src: "/announcement/claims-filter.webm", type: "video/webm" }]}
          poster="/announcement/claims-filter.png"
          aspect="screen"
          captions={[
            { src: "/video-player/claims-filter.en.vtt", srclang: "en", label: "English", default: true },
            { src: "/video-player/claims-filter.rw.vtt", srclang: "rw", label: "Kinyarwanda" },
          ]}
        />
      </div>
      <div data-case="silent">
        <VideoPlayer title="Silent" src={[{ src: "/announcement/claims-filter.webm", type: "video/webm" }]} noSpeech />
      </div>
      <div data-case="error">
        <VideoPlayer title="Missing" src="data:video/webm;base64,AAAA" noSpeech />
      </div>
      <div data-case="rw" lang="rw">
        <VideoPlayer title="Uko wayungurura ubusabe bwawe" src={[{ src: "/announcement/claims-filter.webm", type: "video/webm" }]} captions={[{ src: "/video-player/claims-filter.rw.vtt", srclang: "rw", label: "Kinyarwanda", default: true }]} text={{ play: "Tangira", pause: "Hagarara", captions: "Inyandiko" }} />
      </div>
    </main>
  );
}
