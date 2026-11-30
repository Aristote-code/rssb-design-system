/**
 * The sample people and records the Figma pages show, in one place so a member, an employer and a
 * claim read the same on every page (one name, one email, one reference, one date format).
 */
export const MEMBER = { name: "Mukamana Claudine", role: "Member", email: "mukamana@example.rw", memberId: "40021734" };

export const EMPLOYER = { name: "Inyange Industries Ltd", admin: "Uwase Mutoni", adminRole: "Employer administrator" };

/** The member's maternity leave claim. Dates are written in full: day, month name, year. */
export const CLAIM = {
  title: "Maternity leave claim",
  reference: "CLM-2026-0142",
  submitted: "12 November 2026",
  firstDayOfLeave: "2 January 2027",
  expectedBirth: "10 January 2027",
  paidTo: "Bank account ending 4821",
};

/** Employees of EMPLOYER on a contributions list: the member first, then two colleagues. */
export const EMPLOYEES = [
  { id: "1", name: MEMBER.name, memberId: MEMBER.memberId, amount: "186,400", status: "Paid" },
  { id: "2", name: "Niyonzima Jean Bosco", memberId: "40038812", amount: "412,300", status: "Paid" },
  { id: "3", name: "Uwimana Aline", memberId: "40051290", amount: "94,000", status: "Overdue" },
];

/* Three other records Textarea's examples write about, each its own record with its own reference
   and date (never the maternity claim's). */
/** A member's claim for a medical bill paid for her son. */
export const BILL_CLAIM = {
  title: "Medical bill claim",
  reference: "CLM-2026-0198",
  treated: "2 November 2026",
  hospital: "Kibagabaga Hospital",
};
/** A member's complaint that her pension started from the wrong date, already sent. */
export const PENSION_COMPLAINT = {
  title: "Pension start date complaint",
  reference: "CMP-2026-0311",
  sent: "16 November 2026",
  text: "The pension started from the wrong date. I retired on 1 July 2026, not 1 September 2026, and I have my last payslip from June.",
};
/** A member's appeal against a decision on her invalidity pension. */
export const INVALIDITY_APPEAL = {
  title: "Invalidity pension appeal",
  reference: "APL-2026-0057",
  decision: "Invalidity pension refused",
  decided: "10 October 2026",
};
/** A member's appointment for a medical assessment, booked on DatePicker's page: its own date and time. */
export const APPOINTMENT = {
  title: "Medical assessment",
  length: "30 minutes",
  date: "1 December 2026",
  time: "09:30",
};
