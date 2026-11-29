import { ScrollArea } from "@/registry/ui/scroll-area";

/* Kinyarwanda: longer text, the same box; the region is named in the page's language. */
export function TranslatedTerms() {
  return (
    <div className="rounded-lg border border-default bg-subtle">
      <ScrollArea lang="rw" aria-label="Amabwiriza ya Ejo Heza" className="max-h-menu-max-height">
        <div className="flex flex-col gap-12 p-16 text-caption-regular text-secondary">
          <p className="m-0">1. Ushobora kuzigama amafaranga yose ushaka, igihe icyo ari cyo cyose, ukoresheje Mobile Money, banki cyangwa umukozi wa RSSB.</p>
          <p className="m-0">2. Leta yongera umusanzu ku bwizigame bwawe buri mwaka uzigamye nibura amafaranga 15,000.</p>
          <p className="m-0">3. Nyuma y&apos;imyaka itanu, ushobora gukuramo igice cy&apos;ubwizigame bwawe ugura inzu cyangwa wishyurira abana amashuri.</p>
          <p className="m-0">4. Guhera ku myaka 55, uhabwa ubwizigame bwawe nka pansiyo ya buri kwezi.</p>
          <p className="m-0">5. Iyo upfuye mbere y&apos;imyaka 55, ubwizigame bwawe buhabwa abo wagennye.</p>
        </div>
      </ScrollArea>
    </div>
  );
}
