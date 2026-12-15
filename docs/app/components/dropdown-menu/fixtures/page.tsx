import type { Metadata } from "next";
import { Button } from "@/registry/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/ui/dropdown-menu";
import { Icon } from "@/registry/ui/icon";
import { FixtureEvents } from "./events";

/**
 * Test fixture (not in the nav, not indexed) for tests/dropdown-menu.test.mjs and the review
 * screenshots. One menu per [data-case]; ?open=<case> opens that menu on load (forced open), so a
 * test or a screenshot can measure it without driving the trigger. Chosen items are logged in
 * [data-chosen] by FixtureEvents.
 */
export const metadata: Metadata = { title: "Dropdown menu fixtures", robots: { index: false } };

const LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const PEOPLE = [
  ["Mukamana Alice", "Senior claims officer"],
  ["Habineza Patrick", "Claims officer"],
  ["Uwera Claudine", "Claims officer"],
  ["Habimana Eric", "Medical adviser"],
  ["Kayitesi Solange", "Pension officer"],
  ["Niyonzima Jean", "Pension officer"],
  ["Ingabire Grace", "Claims officer"],
  ["Mugisha Olivier", "Compliance officer"],
  ["Uwimana Diane", "Operations supervisor"],
];
const TEAMS = [
  ["Claims review", "6 officers"],
  ["Pension payments", "4 officers"],
  ["Medical board", "5 members"],
];

export default async function DropdownMenuFixtures({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  // The static export (Netlify) has no query string; tests run against the dev server, which does.
  const { open } = process.env.NEXT_OUTPUT === "export" ? { open: undefined } : await searchParams;
  const opened = (id: string) => (open === id ? { defaultOpen: true } : {});
  return (
    <main id="main" className="flex flex-col gap-24 py-24">
      <h1>Dropdown menu fixtures</h1>
      <FixtureEvents />

      {/* Keyboard: a disabled item (skipped), type-ahead pairs (Download / Delete), a destructive item
          last after a separator, controls before and after the trigger (Tab). */}
      <section data-case="keyboard" aria-label="Keyboard" className="flex flex-wrap items-center gap-8">
        <Button variant="outline" data-testid="before">
          Before
        </Button>
        <DropdownMenu {...opened("keyboard")}>
          <DropdownMenuTrigger>
            <Button variant="outline" trailingIcon="chevron-down" data-testid="trigger">
              Claim actions
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem leadingIcon="eye">View claim</DropdownMenuItem>
            <DropdownMenuItem leadingIcon="document-download" trailingText="PDF">
              Download receipt
            </DropdownMenuItem>
            <DropdownMenuItem leadingIcon="printer" disabled>
              Print receipt
            </DropdownMenuItem>
            <DropdownMenuItem leadingIcon="edit">Edit claim</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" leadingIcon="trash">
              Delete claim
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="outline" data-testid="after">
          After
        </Button>
      </section>

      {/* Row menu: icon-only trigger at the end of a row, menu aligned to the end. */}
      <section data-case="row" aria-label="Row menu" className="flex items-center justify-end gap-8">
        <span className="text-caption-regular text-secondary">CLM-0142</span>
        <DropdownMenu {...opened("row")}>
          <DropdownMenuTrigger>
            <Button variant="ghost" size="sm" iconOnly aria-label="More actions for claim CLM-0142" data-testid="row-trigger">
              <Icon name="more" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem leadingIcon="eye" asChild>
              <a href="#claim-clm-0142">View claim</a>
            </DropdownMenuItem>
            <DropdownMenuItem leadingIcon="document-download" trailingText="PDF">
              Download receipt
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" leadingIcon="trash">
              Delete claim
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </section>

      {/* Account menu: links, a labelled language group (radio items), Sign out neutral and last. */}
      <section data-case="account" aria-label="Account menu" className="flex justify-end">
        <DropdownMenu {...opened("account")}>
          <DropdownMenuTrigger>
            <Button variant="ghost" trailingIcon="chevron-down" data-testid="account-trigger">
              Uwase Mutoni
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem leadingIcon="profile-circle" asChild>
              <a href="#profile">Profile and settings</a>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup value="en">
              <DropdownMenuLabel>Language</DropdownMenuLabel>
              <DropdownMenuRadioItem value="rw" lang="rw">
                Kinyarwanda
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="en" lang="en">
                English
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="fr" lang="fr">
                Français
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </section>

      {/* Choosing a person: avatars in place of icons, with a role or an email under each name. */}
      <section data-case="people" aria-label="People" className="flex flex-wrap items-center gap-8">
        <DropdownMenu {...opened("people")}>
          <DropdownMenuTrigger>
            <Button variant="outline" trailingIcon="chevron-down" data-testid="people-trigger">
              Assign
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem avatar={{ name: "Mukamana Alice" }} description="Senior claims officer">
              Mukamana Alice
            </DropdownMenuItem>
            <DropdownMenuItem avatar={{ name: "Habineza Patrick" }} description="Claims officer">
              Habineza Patrick
            </DropdownMenuItem>
            <DropdownMenuItem avatar={{ name: "Uwera Claudine", src: "/modal/member-photo.jpg" }}>Uwera Claudine</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </section>

      {/* Settings toggled from a menu, and items with a description. */}
      <section data-case="checkbox" aria-label="Checkbox items" className="flex flex-wrap items-center gap-8">
        <DropdownMenu {...opened("checkbox")}>
          <DropdownMenuTrigger>
            <Button variant="outline" leadingIcon="filter" data-testid="checkbox-trigger">
              Show
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Contributions</DropdownMenuLabel>
              <DropdownMenuCheckboxItem checked>Paid</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={false}>Overdue</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={false} disabled>
                Refunded
              </DropdownMenuCheckboxItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu {...opened("description")}>
          <DropdownMenuTrigger>
            <Button variant="secondary" leadingIcon="add" data-testid="description-trigger">
              Add
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem leadingIcon="user-add" description="A child, spouse or parent you support">
              Add dependant
            </DropdownMenuItem>
            <DropdownMenuItem leadingIcon="building" description="If you changed jobs this year, add your new employer so your contributions are counted">
              Add employer
            </DropdownMenuItem>
            <DropdownMenuItem leadingIcon="card-add" description="For refunds and benefits" disabled>
              Add bank account
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </section>

      {/* Long: more than menu-max-height, so it scrolls; search forced off, so the plain menu scrolls itself. */}
      <section data-case="long" aria-label="Long menu" className="flex flex-wrap items-center gap-8">
        <DropdownMenu {...opened("long")}>
          <DropdownMenuTrigger>
            <Button variant="outline" trailingIcon="chevron-down" data-testid="long-trigger">
              Download a statement
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent search={false}>
            {LONG.map((m) => (
              <DropdownMenuItem key={m} trailingText="2026">
                {m}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </section>

      {/* Search: 13 people in two labelled groups (more than 7 items), so the search field shows by itself.
          A disabled item is skipped by ArrowDown from the field. Short: 7 items, no search. Forced: 3 items with search. */}
      <section data-case="search" aria-label="Search" className="flex flex-wrap items-center gap-8">
        <DropdownMenu {...opened("search")}>
          <DropdownMenuTrigger>
            <Button variant="outline" trailingIcon="chevron-down" data-testid="search-trigger">
              Assign case
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent text={{ search: "Search people and teams" }}>
            <DropdownMenuGroup>
              <DropdownMenuLabel>People</DropdownMenuLabel>
              <DropdownMenuItem avatar={{ name: "Ahishakiye Ange" }} description="On leave" disabled>
                Ahishakiye Ange
              </DropdownMenuItem>
              {PEOPLE.map(([name, role]) => (
                <DropdownMenuItem key={name} avatar={{ name }} description={role}>
                  {name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Teams</DropdownMenuLabel>
              {TEAMS.map(([name, members]) => (
                <DropdownMenuItem key={name} avatar={{ name }} description={members}>
                  {name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu {...opened("seven")}>
          <DropdownMenuTrigger>
            <Button variant="outline" trailingIcon="chevron-down" data-testid="seven-trigger">
              Seven months
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {LONG.slice(0, 7).map((m) => (
              <DropdownMenuItem key={m}>{m}</DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu {...opened("forced")}>
          <DropdownMenuTrigger>
            <Button variant="outline" trailingIcon="chevron-down" data-testid="forced-trigger">
              Three, with search
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent search text={{ search: "Search languages" }}>
            <DropdownMenuItem lang="rw">Kinyarwanda</DropdownMenuItem>
            <DropdownMenuItem lang="en">English</DropdownMenuItem>
            <DropdownMenuItem lang="fr">Français</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </section>

      {/* Flip: a trigger at the bottom of the page; the menu opens above it when there is no room below. */}
      <div className="min-h-screen" aria-hidden="true" />
      <section data-case="flip" aria-label="Flip" className="flex items-center gap-8 pb-8">
        <DropdownMenu {...opened("flip")}>
          <DropdownMenuTrigger>
            <Button variant="outline" data-testid="flip-trigger">
              Payment actions
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>View payment</DropdownMenuItem>
            <DropdownMenuItem>Download receipt</DropdownMenuItem>
            <DropdownMenuItem>Report a problem</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">Cancel payment instruction</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </section>
    </main>
  );
}
