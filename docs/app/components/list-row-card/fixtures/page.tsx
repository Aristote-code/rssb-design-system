import type { Metadata } from "next";
import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";

/** Test fixture (not in the nav, not indexed): every slot, a link row, the selected states and long labels, one per [data-case] cell, for tests/list-row-card.test.mjs. */
export const metadata: Metadata = { title: "List row card fixtures", robots: { index: false } };

export default function ListRowCardFixtures() {
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-24 p-24">
      <h1 className="m-0 text-feature-bold text-primary">List row card fixtures</h1>
      <div data-case="simple">
        <ListRowCard title="Equity Bank Rwanda" description="Account ending 0937" />
      </div>
      <div data-case="full">
        <ListRowCard
          icon="bank"
          title="Bank of Kigali"
          description="Account ending 4821"
          badge={<Badge variant="success">Default</Badge>}
          valueLabel="Monthly"
          value="RWF 412,300"
          action={
            <Button variant="tertiary" size="sm" aria-label="Edit Bank of Kigali">
              Edit
            </Button>
          }
        />
      </div>
      <div data-case="avatar">
        <ListRowCard avatar={<Avatar name="Ishimwe Kevin" decorative />} title="Ishimwe Kevin" description="Son" />
      </div>
      <div data-case="link">
        <ListRowCardGroup aria-label="Branches">
          <ListRowCard
            href="#kigali"
            icon="building"
            title="Kigali head office"
            description="214 employees"
            action={
              <Button variant="tertiary" size="sm" aria-label="Edit Kigali head office">
                Edit
              </Button>
            }
          />
          <ListRowCard href="#musanze" icon="building" title="Musanze branch" description="38 employees" />
        </ListRowCardGroup>
      </div>
      <div data-case="selected-link">
        <ListRowCard href="#case" selected icon="document-text" title="Niyonzima Jean Bosco" description="OH260600011" />
      </div>
      <div data-case="selected">
        <ListRowCard selected icon="bank" title="Bank of Kigali" description="Account ending 4821" />
      </div>
      <div data-case="long" lang="fr">
        <ListRowCard
          icon="bank"
          title="Banque Populaire du Rwanda, agence de Nyabugogo"
          description="Compte se terminant par 4821 · Uwase Mutoni Claudine"
          badge={<Badge variant="success">Compte par défaut</Badge>}
          action={
            <Button variant="tertiary" size="sm" aria-label="Modifier Banque Populaire du Rwanda">
              Modifier
            </Button>
          }
        />
      </div>
    </main>
  );
}
