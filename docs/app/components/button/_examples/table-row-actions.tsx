import { Button } from "@/registry/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/ui/dropdown-menu";
import { Icon } from "@/registry/ui/icon";

const PAYMENTS = [
  { id: "2026-11", period: "November 2026", amount: "45,000 RWF" },
  { id: "2026-10", period: "October 2026", amount: "45,000 RWF" },
  { id: "2026-09", period: "September 2026", amount: "42,500 RWF" },
];

export default function TableRowActions() {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <caption className="pb-8 text-left text-caption-bold text-secondary">Contribution payments</caption>
        <thead>
          <tr className="border-b border-default bg-subtle">
            <th scope="col" className="px-12 py-8 text-caption-bold text-secondary">
              Period
            </th>
            <th scope="col" className="px-12 py-8 text-caption-bold text-secondary">
              Amount
            </th>
            <th scope="col" className="px-12 py-8 text-right text-caption-bold text-secondary">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {PAYMENTS.map((p) => (
            <tr key={p.id} className="border-b border-default">
              <th scope="row" id={`payment-${p.id}`} className="whitespace-nowrap px-12 py-8 text-caption-regular text-primary">
                {p.period}
              </th>
              <td className="whitespace-nowrap px-12 py-8 text-caption-regular text-primary">{p.amount}</td>
              <td className="px-12 py-8">
                <div className="flex justify-end gap-4">
                  <Button variant="ghost" size="sm" aria-describedby={`payment-${p.id}`}>
                    View
                  </Button>
                  <Button variant="ghost" size="sm" leadingIcon="document-download" aria-describedby={`payment-${p.id}`}>
                    Download receipt
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost" size="sm" iconOnly aria-label={`More actions for ${p.period}`}>
                        <Icon name="more" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem leadingIcon="sms">Email receipt</DropdownMenuItem>
                      <DropdownMenuItem leadingIcon="message-question">Report a problem</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
