"use client";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";
import { VideoPlayer } from "@/registry/ui/video-player";

/* Employer: a tutorial with its transcript under it, for people who would rather read. */
export function WithTranscript() {
  return (
    <div className="flex flex-col gap-16">
      <VideoPlayer title="How to declare your employees" src="/announcement/claims-filter.mp4" poster="/announcement/claims-filter.png" aspect="screen" captions={[{ src: "/video-player/claims-filter.en.vtt", srclang: "en", label: "English", default: true }]} />
      <Accordion>
        <AccordionItem value="transcript">
          <AccordionTrigger>Read the transcript</AccordionTrigger>
          <AccordionContent>To find a claim quickly, open Claims and choose Filter. Pick a status, such as Waiting for documents, and a date range. The list shows only the claims that match. Clear the filter to see them all.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
