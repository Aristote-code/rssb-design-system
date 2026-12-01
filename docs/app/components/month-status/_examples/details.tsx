import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { MonthStatus, type MonthState, type MonthStatusMonth } from "@/registry/ui/month-status";
import { PopoverBody, PopoverDetailRow, PopoverFooter, PopoverHeader, PopoverStatusRow } from "@/registry/ui/popover";

const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/* One month's detail: the employer, the period, the status and one action. */
function detail(month: number, year: number, status: MonthState) {
  const paid = status === "paid";
  return (
    <>
      <PopoverHeader title="Contribution details" description={`${LONG[month - 1]} ${year}, from your employer`} />
      <PopoverBody>
        <PopoverDetailRow icon="buildings" strong>
          Umucyo Builders Ltd
        </PopoverDetailRow>
        <PopoverDetailRow icon="calendar">Working period: 8 Aug 2020 to today</PopoverDetailRow>
        <PopoverStatusRow label="Status">
          <Badge variant={paid ? "success" : status === "due" ? "warning" : "error"}>{paid ? `Paid on 28 ${LONG[month - 1].slice(0, 3)}` : status === "due" ? "Due by 15 Dec" : "No contribution paid"}</Badge>
        </PopoverStatusRow>
      </PopoverBody>
      <PopoverFooter>{paid ? <Button leadingIcon="document-download">Download receipt</Button> : <Button leadingIcon="message-question">Report issue</Button>}</PopoverFooter>
    </>
  );
}

const states: MonthState[] = ["paid", "paid", "paid", "missed", "paid", "paid", "paid", "missed", "paid", "paid", "paid", "due"];

/* The last twelve months, December 2025 to November 2026, each with its detail. */
const months: MonthStatusMonth[] = states.map((status, i) => {
  const month = i === 0 ? 12 : i;
  const year = i === 0 ? 2025 : 2026;
  return { year, month, status, details: detail(month, year, status) };
});

export function MonthDetails() {
  return <MonthStatus months={months} label="Your contributions, December 2025 to November 2026" />;
}
