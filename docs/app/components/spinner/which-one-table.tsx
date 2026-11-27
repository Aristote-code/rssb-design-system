import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { KnownLayout, MeasurableWork, PressedButton, SmallModule } from "./_examples/which-one";

/* The "which one to use" table shared by the Spinner, Progress bar and Skeleton pages: the
   situation, the component, and a live sample. The samples are the which-one example's code. */
const ROWS = [
  { key: "button", when: "Someone pressed a button and waits for its result (pay, save, submit)", use: "Button loading", note: "At once, no delay. The label stays.", render: <PressedButton /> },
  { key: "skeleton", when: "A region whose layout is known loads: a list, a card, a table, a page body", use: "Skeleton", note: "Shapes in that layout; titles, tabs and toolbars stay real.", render: <KnownLayout /> },
  { key: "spinner", when: "A small module, or a layout you cannot predict, loads for a few seconds", use: "Spinner", note: "Always with words that say what is loading.", render: <SmallModule /> },
  { key: "progress", when: "Work you can measure (uploads, batches), or anything over about 10 seconds", use: "ProgressBar", note: "Percent or steps, time left, and a way to cancel an upload.", render: <MeasurableWork /> },
  { key: "days", when: "A process that takes days: a claim in review, a pension application", use: "Status Badge", note: "\"In review\", with the date of the last step. Never a spinner or a bar.", render: <CellText>A Badge such as In review</CellText> },
];

export function WhichOneTable() {
  return (
    <DocTable
      caption="Which loading indicator to use"
      className="mt-0 w-full"
      columns={[
        { label: "What is happening", width: "30%" },
        { label: "Use", width: "28%" },
        { label: "Looks like", width: "42%" },
      ]}
      rows={ROWS.map((r) => ({
        key: r.key,
        cells: [
          <CellText key="w">{r.when}</CellText>,
          <div key="u" className="grid gap-4">
            <Chip>{r.use}</Chip>
            <CellText>{r.note}</CellText>
          </div>,
          <div key="l" className="flex">{r.render}</div>,
        ],
      }))}
    />
  );
}
