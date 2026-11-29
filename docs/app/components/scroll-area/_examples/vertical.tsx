import { ScrollArea } from "@/registry/ui/scroll-area";

export function VerticalScroll() {
  return (
    <div className="rounded-lg border border-default">
      <ScrollArea aria-label="How contributions are worked out" className="max-h-menu-max-height">
        <div className="flex flex-col gap-12 p-16 text-caption-regular text-secondary">
          <p className="m-0">Your employer declares your gross salary to RSSB every month and pays the contribution by the 15th of the following month.</p>
          <p className="m-0">For the pension scheme, 6% of your gross salary is paid: 3% deducted from your salary and 3% paid by your employer.</p>
          <p className="m-0">For occupational hazards, your employer pays 2% of your gross salary. Nothing is deducted from your pay.</p>
          <p className="m-0">For maternity leave benefits, 0.6% is paid: 0.3% from your salary and 0.3% from your employer.</p>
          <p className="m-0">For medical insurance, 15% of the basic salary is paid: 7.5% by you and 7.5% by your employer.</p>
          <p className="m-0">If a contribution is paid late, a surcharge is added for each month it is late. Your statement shows every month that has been paid.</p>
        </div>
      </ScrollArea>
    </div>
  );
}
