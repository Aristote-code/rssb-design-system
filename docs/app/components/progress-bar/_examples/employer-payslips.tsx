import { Button } from "@/registry/ui/button";
import { ProgressBar } from "@/registry/ui/progress-bar";

export function SendingPayslips() {
  return (
    <section aria-labelledby="payslips-title" className="grid gap-16 rounded-lg border border-default bg-surface p-24">
      <h4 id="payslips-title" className="text-content-bold text-primary">
        November declaration
      </h4>
      <div className="flex items-start gap-8">
        <ProgressBar className="flex-1" label="Sending payslips" value={40} valueText="48 of 120 payslips" hint="About 2 minutes left. You can leave this page" />
        <Button variant="ghost" size="sm" className="-my-8">
          Stop sending
        </Button>
      </div>
    </section>
  );
}
