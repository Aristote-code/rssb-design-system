import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { SearchSectors } from "./_examples/clear-and-escape";
import { SearchStatements } from "./_examples/disabled";
import { EmployerRoster } from "./_examples/employer-roster";
import { SearchEmployers } from "./_examples/empty";
import { SearchDependants } from "./_examples/with-error";
import { SearchPensioners } from "./_examples/filled";
import { FindMember } from "./_examples/find-member";
import { SearchPensionPayments } from "./_examples/focus";
import { SearchHelp } from "./_examples/help-centre";
import { SearchMembers } from "./_examples/hero";
import { SearchBeneficiaries } from "./_examples/hint";
import { SearchContributions } from "./_examples/hover";
import { FindMemberLongLabels } from "./_examples/long-labels";
import { SearchContributionsOnMobile } from "./_examples/mobile";
import { NoMembersFound } from "./_examples/no-results";
import { SearchClaims } from "./_examples/search-claims";
import { SearchBranches } from "./_examples/size-lg";
import { SearchHealthFacilities } from "./_examples/size-md";
import { SearchReceipts } from "./_examples/size-sm";
import { SearchMembersTranslated } from "./_examples/translated";
import { SearchMemberRegister } from "./_examples/visible-label";
import { SearchEmployersByTin } from "./_examples/with-submit";
import "./states.css";

export const metadata: Metadata = { title: "Search field" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "search-field", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import * as React from "react";
import { SearchField } from "@/components/ui/search-field";

export function MemberSearch({ onFind }: { onFind: (query: string) => void }) {
  return (
    <SearchField
      label="Find a member"
      placeholder="Member ID or name"
      name="q"
      submitLabel="Find member"
      onSearch={(query) => onFind(query.trim())}
    />
  );
}`;

export default function SearchFieldPage() {
  const examples: ComponentExample[] = [
    /* ---- States ---- */
    {
      id: "empty",
      title: "Empty",
      notes: [
        "At rest: the field box, the magnifier at the start and a placeholder that says what can be searched (\"Employer name or TIN\"), never just \"Search\". The label is there for screen readers (\"Search employers\"); the magnifier and the placeholder show the purpose to everyone else.",
      ],
      a11y: 'The input is named by the hidden label, and the search landmark around it takes the same name: "Search employers, search". The magnifier is decorative and hidden from screen readers.',
      code: source("empty"),
      render: <ExampleWidth id="empty" width="field"><SearchEmployers /></ExampleWidth>,
    },
    {
      id: "filled",
      title: "Filled, with Clear",
      notes: [
        "With a value, Clear appears at the end of the box: a close-circle in icon-strong, in a square as tall as the box inside its border (34, 38 or 46), so it is easy to hit with a thumb. Pointer over it fills a radius-sm square bg-muted. It disappears again once the box is empty.",
      ],
      a11y: 'Clear is a real button named "Clear search" (the clearSearch word of FieldTextProvider; clearLabel names one search on its own). Tab reaches it after the input.',
      code: source("filled"),
      render: <ExampleWidth id="filled" width="field"><SearchPensioners /></ExampleWidth>,
    },
    {
      id: "hover",
      title: "Hover",
      notes: [
        "Pointer over the box turns its edge border-primary; nothing else changes. A press anywhere on the box, the magnifier included, puts the caret in the input. Drawn here statically.",
      ],
      code: source("hover"),
      render: <ExampleWidth id="hover" width="field" forceField="hover"><SearchContributions /></ExampleWidth>,
    },
    {
      id: "focus",
      title: "Focus",
      notes: [
        "Focus in the input draws the border-primary edge and the RSSB focus ring (2px border-focus, 2px away) around the whole box, from a click as well as from the keyboard. Keyboard focus on Clear rings only Clear's square. Drawn here statically.",
      ],
      code: source("focus"),
      render: <ExampleWidth id="focus" width="field" forceField="focus"><SearchPensionPayments /></ExampleWidth>,
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: [
        "Only when the search does not apply yet, with the reason in the hint. The box turns bg-subtle, the magnifier and value text-neutral-disabled, there is no Clear, and the input cannot be focused. A submit Button beside it is disabled with it. Often it is better to show the search only once it applies.",
      ],
      code: source("disabled"),
      render: <ExampleWidth id="disabled" width="field"><SearchStatements /></ExampleWidth>,
    },
    {
      id: "error",
      title: "Error",
      notes: [
        "Rare: only for a rule the search needs, such as a minimum length. The message sits under the box with the status-error icon, the edge turns border-error, and what was typed stays. No results is not an error: say it with the results (see No results).",
      ],
      a11y: 'The input gets aria-invalid, and aria-describedby names the error, read after a hidden "Error:" when the box gets focus.',
      code: source("with-error"),
      render: <ExampleWidth id="error" width="field"><SearchDependants /></ExampleWidth>,
    },
    {
      id: "hint",
      title: "With a hint",
      notes: [
        "A hint under the box says what matches when the placeholder cannot say it all. It stays visible while people type; the placeholder does not. Most searches need none.",
      ],
      a11y: "aria-describedby names the hint, so it is read with the hidden label when the box gets focus.",
      code: source("hint"),
      render: <ExampleWidth id="hint" width="field"><SearchBeneficiaries /></ExampleWidth>,
    },

    /* ---- Sizes ---- */
    {
      id: "size-sm",
      title: "Small (sm)",
      notes: [
        "36 tall, caption-regular value, 16 icons, Clear 34 square. For table toolbars on desktop screens used with a pointer, beside sm Buttons; never on touch screens, where 14px text makes iOS zoom in. The submit Button takes the field's size, here outline because the page already has its primary button.",
      ],
      code: source("size-sm"),
      render: <ExampleWidth id="size-sm" width="field"><SearchReceipts /></ExampleWidth>,
    },
    {
      id: "size-md",
      title: "Medium (md)",
      notes: ["40 tall, content-regular value, 20 icons, Clear 38 square. The default, for searches on pages and panels, beside md Buttons."],
      code: source("size-md"),
      render: <ExampleWidth id="size-md" width="field"><SearchHealthFacilities /></ExampleWidth>,
    },
    {
      id: "size-lg",
      title: "Large (lg)",
      notes: ["48 tall, content-regular value, 20 icons, Clear 46 square. For mobile screens and for a search that is the main thing on its page, beside lg Buttons."],
      code: source("size-lg"),
      render: <ExampleWidth id="size-lg" width="field"><SearchBranches /></ExampleWidth>,
    },

    /* ---- Behaviour and slots ---- */
    {
      id: "clear-and-escape",
      title: "Clear and Escape",
      notes: [
        "Press Clear, or Escape in the box: the value empties, focus stays in the box, onValueChange runs with an empty value and onClear runs after it. With an empty box, Escape goes on as usual, so it can still close a dialog the search sits in.",
        "The browser's own clear button for search inputs is hidden, so there is one Clear.",
      ],
      a11y: "Clear puts focus back in the input whether it was pressed with a pointer or from the keyboard; the status line under the box says the search was cleared.",
      code: source("clear-and-escape"),
      render: <ExampleWidth id="clear-and-escape" width="field"><SearchSectors /></ExampleWidth>,
    },
    {
      id: "with-submit",
      title: "With a Search button",
      notes: [
        "When the search runs on submit (a server lookup) rather than as people type, submitLabel adds an RSSB Button beside the box: 8 apart, the same size, inside the search landmark. Enter in the box does the same as the button; both call onSearch with the value. Never a magnifier button inside the box.",
      ],
      a11y: "The button is a real button with its own visible label (\"Search\"); a status line announces what is being searched, and focus stays in the box.",
      code: source("with-submit"),
      render: <ExampleWidth id="with-submit" width="field"><SearchEmployersByTin /></ExampleWidth>,
    },
    {
      id: "visible-label",
      title: "Visible label",
      notes: [
        "hideLabel={false} shows the label above the box, for a search whose purpose the page around it does not already make clear. Still no \"(Optional)\": a search is never a question to answer.",
      ],
      code: source("visible-label"),
      render: <ExampleWidth id="visible-label" width="field"><SearchMemberRegister /></ExampleWidth>,
    },
    {
      id: "translated",
      title: "In French and Kinyarwanda",
      notes: [
        "Every word comes from the product's translation files: the label, the placeholder and, with a submit button, its label on the field; Clear's name (clearSearch) in the FieldTextProvider that translates every form control. Set lang on the passage in another language.",
      ],
      code: source("translated"),
      render: <ExampleWidth id="translated" width="field"><SearchMembersTranslated /></ExampleWidth>,
    },
    {
      id: "long-labels",
      title: "Long labels on a phone",
      notes: [
        "Drawn 400 wide, about a phone's width. A visible label wraps. The box keeps at least search-field-min-width (192, about 13 typed characters) and the submit Button its whole label: \"Shakisha\" fits beside the box, while \"Rechercher un membre\" does not and wraps under it, at the start. Keep the button to a word or two on a phone where you can. A placeholder cannot wrap: keep it short and let the label carry the full meaning.",
      ],
      code: source("long-labels"),
      render: <ExampleWidth id="long-labels" width="form"><FindMemberLongLabels /></ExampleWidth>,
    },

    /* ---- RSSB searches ---- */
    {
      id: "find-member",
      title: "Find a member",
      notes: [
        "A staff tool looks a member up by member ID or name on the server, so the search runs on submit with Find member, the page's primary action. Press it with an empty box: the error asks for a member ID or name and clears as soon as you type. Search for \"Mukamana\" or \"4002\": the count is announced and the matches listed under it.",
      ],
      a11y: "Focus stays in the box after a search; the status line (role status) announces \"2 members found\", and the list follows it in reading order.",
      code: source("find-member"),
      render: <ExampleWidth id="find-member" width="form"><FindMember /></ExampleWidth>,
    },
    {
      id: "search-claims",
      title: "Search claims as you type",
      notes: [
        "A live search filters a list already on the page, so there is no button: the list changes on every key. The count above the list (\"2 of 5 claims match\") updates 300 ms after typing stops, so a screen reader hears one count, not one per key. Amounts are in RWF and each status is a word.",
      ],
      a11y: "The count is a polite status region; focus never moves to the results.",
      code: source("search-claims"),
      render: <ExampleWidth id="search-claims" width="wide"><SearchClaims /></ExampleWidth>,
    },
    {
      id: "help-centre",
      title: "Search the help centre",
      notes: [
        "On the help centre the search is the main thing on the page: lg, with a Search button, and a placeholder that gives an example of what people ask (\"e.g. pension age\"). Try \"pension\" or \"maternity\".",
      ],
      code: source("help-centre"),
      render: <ExampleWidth id="help-centre" width="wide"><SearchHelp /></ExampleWidth>,
    },
    {
      id: "employer-roster",
      title: "Employer roster toolbar",
      notes: [
        "A table toolbar on a desktop employer portal: sm search, Filter and Download in one row, all 36 tall. The search filters the table next to it inside the roster's own region, so landmark={false}: a page of tables must not fill up with search landmarks. On a phone the buttons move under the search.",
      ],
      a11y: "Without the landmark the input is still named by its label (\"Search employees\"); the count \"Showing 2 of 6 employees\" is announced 300 ms after typing stops.",
      code: source("employer-roster"),
      render: <ExampleWidth id="employer-roster" width="full"><EmployerRoster /></ExampleWidth>,
    },
    {
      id: "no-results",
      title: "No results",
      notes: [
        "Say what was searched, suggest what to try (\"Check the spelling or search by member ID\") and offer a way back with Clear search, which empties the box and puts focus back in it. No results is a status, not an error: the box keeps its normal edge.",
      ],
      a11y: "The message is in the status region, so it is announced as it appears.",
      code: source("no-results"),
      render: <ExampleWidth id="no-results" width="form"><NoMembersFound /></ExampleWidth>,
    },
    {
      id: "mobile",
      title: "Search on a phone",
      notes: [
        "On a phone, a Search contributions button opens the search across the full width at lg, with Cancel beside it at the same size and outside the box. Cancel closes the search, shows the whole list again and puts focus back on the button that opened it.",
      ],
      code: source("mobile"),
      render: <ExampleWidth id="mobile" width="form"><SearchContributionsOnMobile /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="search-field"
      hero={{
        code: source("hero"),
        render: <ExampleWidth id="hero" width="field"><SearchMembers /></ExampleWidth>,
      }}
      usage={{
        path: "/app/staff/find-member.tsx",
        code: usageCode,
        intro: (
          <>
            SearchField is built on the Field parts and Button: copy <a href="/components/field">field.tsx</a>, button.tsx, icon.tsx and icon-data.ts beside
            search-field.tsx. Give it a specific label and a placeholder that says what can be searched. Leave the button out for a search that filters as
            people type; add submitLabel when the search runs on submit.
          </>
        ),
        guidance: [
          "Label: what is searched, specific, from the translation files (\"Search members\", \"Search claims\"). It names the input and the search landmark; it stays hidden from sight unless hideLabel is false.",
          "Placeholder: what can be typed (\"Member ID or name\", \"Claim number or member name\"). Never just \"Search\", and never the only name.",
          "Live or submitted: filter a list already on the page as people type (onValueChange, no button); run a server lookup on submit (submitLabel and onSearch).",
          "The submit Button sits beside the box, never inside it, and takes the field's size: primary when finding is the view's main action, outline or secondary when the view already has a primary button.",
          "One search landmark per distinct search. Set landmark={false} for a search inside another landmark that filters what is next to it, such as a table toolbar.",
          "Announce results in a polite role=\"status\" region (\"12 members found\"), 300 ms after typing stops for a live search. Never move focus to the results.",
          "No results is a status, not an error: say what was searched and what to try. error is only for a rule the search needs (\"Enter at least 3 letters of the name\").",
          "Size: md by default, lg on mobile screens and for a page's main search, sm only in pointer-first desktop table toolbars. Filter and Download buttons beside it take the same size.",
          "Search with suggestions in a list under the box is a combobox, which the system does not have: report the gap rather than building one on SearchField.",
          "className is layout only (margin, width, flex-1 in a toolbar). Never colour, height, padding, radius or font.",
        ],
      }}
      examples={examples}
    />
  );
}
