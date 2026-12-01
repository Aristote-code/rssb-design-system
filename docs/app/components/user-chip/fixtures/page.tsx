import type { Metadata } from "next";
import { DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

/**
 * Test fixture (not in the nav, not indexed) for tests/user-chip.test.mjs and the review
 * screenshots. One chip per [data-case]; ?open=<case> opens that chip's menu on load, so a test or a
 * screenshot can measure it without driving the chip.
 */
export const metadata: Metadata = { title: "User chip fixtures", robots: { index: false } };

function Items() {
  return (
    <>
      <DropdownMenuItem leadingIcon="profile-circle" asChild>
        <a href="#profile">Profile</a>
      </DropdownMenuItem>
      <DropdownMenuItem leadingIcon="setting-2">Settings</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </>
  );
}

export default async function UserChipFixtures({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const { open } = process.env.NEXT_OUTPUT === "export" ? { open: undefined } : await searchParams;
  const opened = (id: string) => (open === id ? { defaultOpen: true } : {});
  return (
    <main id="main" className="flex flex-col gap-24 bg-page p-24 text-primary">
      <h1 className="text-heading-4">User chip fixtures</h1>

      <section data-case="default" aria-label="Default" className="flex items-center gap-16">
        <UserChip data-testid="chip" name="Uwase Mutoni" role="Employer administrator" organisation="Umucyo Builders Ltd" {...opened("default")}>
          <Items />
        </UserChip>
        <a href="#after" data-testid="after" className="text-caption-medium text-link">
          After the chip
        </a>
      </section>

      <section data-case="status" aria-label="With a status" className="flex flex-wrap items-center gap-16">
        <UserChip data-testid="chip-status" name="Julie Ineza" role="Member" organisation="Umucyo Builders Ltd" status={{ label: "RAMA eligible", tone: "success" }} {...opened("status")}>
          <Items />
        </UserChip>
        <UserChip data-testid="chip-status-warning" name="Habimana Eric" role="Member" status={{ label: "Cover ends 30 Dec", tone: "warning" }}>
          <Items />
        </UserChip>
        <UserChip data-testid="chip-status-neutral" name="Kayitesi Immaculée" status={{ label: "Voluntary saver", tone: "neutral" }}>
          <Items />
        </UserChip>
      </section>

      <section data-case="no-role" aria-label="Name only" className="flex">
        <UserChip data-testid="chip-no-role" name="Mukamana Alice" {...opened("no-role")}>
          <Items />
        </UserChip>
      </section>

      {/* The layout gives the chip at most 400 across (measure-narrow): the name and the role end in an ellipsis. */}
      <section data-case="long" aria-label="Long name and role" className="flex w-full max-w-measure-narrow">
        <UserChip
          data-testid="chip-long"
          name="Niyonshuti Kagaba Jean de Dieu Etienne Bosco Hakizimana"
          role="Umuyobozi ushinzwe imishahara n’imisanzu y’abakozi mu kigo"
          organisation="Koperative y’abahinzi b’icyayi ba Nyamasheke"
          {...opened("long")}
        >
          <Items />
        </UserChip>
      </section>

      <section data-case="language" aria-label="With a language group" className="flex justify-end">
        <UserChip data-testid="chip-language" name="Habimana Eric" role="Member" {...opened("language")}>
          <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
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
        </UserChip>
      </section>

      <section data-case="start" aria-label="Menu at the start" className="flex">
        <UserChip data-testid="chip-start" name="Ingabire Claudine" role="Claims officer" organisation="RSSB" align="start" {...opened("start")}>
          <Items />
        </UserChip>
      </section>
    </main>
  );
}
