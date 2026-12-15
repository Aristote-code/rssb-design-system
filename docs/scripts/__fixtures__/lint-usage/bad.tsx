// lint:usage fixture: every rule fires. `npm run test:lint-usage` checks that the findings
// are exactly the ones marked: a comment `expect: rule[, rule]` names the findings on the
// NEXT line. Keep one offending element per line so the markers stay exact.
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Fieldset } from "@/components/ui/field";
import { SideNavigationHeader } from "@/components/ui/side-navigation";
import { TableRowActions } from "@/components/ui/table";
// expect: icon-import
import { Search } from "lucide-react";
// expect: icon-import
import { CloseIcon } from "@/components/icons";
// expect: icon-import
import LogoMark from "./logo-mark.svg";

// expect: colour-literal
const brandIndigo = "#3725c7";

export function BadClaimActions({ onPay }: { onPay: () => void }) {
  return (
    <div>
      {/* expect: colour-literal */}
      <div className="bg-[#3725c7] text-on-primary">Header</div>
      {/* expect: preset-class */}
      <div className="bg-[color:var(--rssb-bg-surface)]">Arbitrary value where bg-surface exists</div>
      {/* expect: chrome-class */}
      <p className="text-text-muted">Docs-chrome class</p>
      {/* expect: unknown-class */}
      <div className="p-6">Off the spacing scale (Tailwind 4px units)</div>
      {/* expect: unknown-class */}
      <h2 className="font-bold">Weight outside a text style</h2>
      {/* expect: primitive-colour */}
      <p className="text-primary-600">Primitive as a class</p>
      {/* expect: colour-literal */}
      <div className="bg-blue-600">Palette class</div>
      {/* expect: colour-literal */}
      <p className="text-[red]">Named colour in an arbitrary value</p>
      {/* expect: colour-literal */}
      <p style={{ color: "rgb(55, 37, 199)" }}>Colour function</p>
      {/* expect: colour-literal */}
      <p style={{ color: "white" }}>Named colour in a style prop</p>
      {/* expect: arbitrary-length */}
      <div className="p-[13px]">Arbitrary padding</div>
      {/* expect: arbitrary-length */}
      <div style={{ padding: 12 }}>Number in a style prop</div>
      {/* expect: arbitrary-length */}
      <div style={{ marginTop: "8px" }}>Length string in a style prop</div>
      {/* expect: unknown-css-var */}
      <p className="text-[color:var(--rssb-text-default)]">Token that does not exist</p>
      {/* expect: unknown-css-var */}
      <p style={{ color: "var(--brand-blue)" }}>Invented variable</p>
      {/* expect: unknown-css-var */}
      <p className="text-[color:var(--color-text)]">Docs-chrome variable</p>
      {/* expect: primitive-colour */}
      <div className="bg-[color:var(--rssb-primary-600)]">Primitive fill</div>
      {/* expect: primitive-colour */}
      <p style={{ color: "var(--rssb-neutral-900)" }}>Primitive text</p>
      {/* expect: unknown-prop */}
      <Button isLoading>Pay contribution</Button>
      {/* expect: unknown-prop */}
      <Button fullWidth>Continue</Button>
      {/* expect: unknown-prop */}
      <Button tone="brand">Continue</Button>
      {/* expect: unknown-value */}
      <Button variant="danger">Remove dependant</Button>
      {/* expect: unknown-value */}
      <Button size="large">Continue</Button>
      {/* expect: unknown-value */}
      <Button type="link">View claims</Button>
      {/* expect: button-icon-only-label */}
      <Button iconOnly variant="ghost"><Icon name="search-normal" /></Button>
      {/* expect: icon-unknown-name */}
      <Icon name="check" />
      {/* expect: icon-unknown-name */}
      <Button leadingIcon="plus">Add dependant</Button>
      {/* expect: icon-alias */}
      <Icon name="warning" />
      {/* expect: icon-alias */}
      <Button variant="outline" leadingIcon="danger">Review overdue payments</Button>
      {/* expect: icon-alias, icon-alias */}
      <Icon name={overdue ? "warning" : "danger"} />
      {/* expect: unknown-value */}
      <Button trailingIcon={<Icon name="arrow-right" />}>Continue</Button>
      {/* expect: icon-size */}
      <Icon name="add" size={18} />
      {/* expect: icon-size */}
      <Button iconOnly aria-label="Close dialog"><Icon name="close" size={24} /></Button>
      {/* expect: icon-bulk-in-control */}
      <Button iconOnly variant="ghost" aria-label="Edit claim"><Icon name="edit" variant="bulk" /></Button>
      {/* expect: icon-bulk-in-control */}
      <DropdownMenuItem><Icon name="eye" variant="bulk" /> View claim</DropdownMenuItem>
      {/* expect: icon-bulk-in-control */}
      <Button><Icon name="add" variant="twotone" /> Add dependant</Button>
      {/* expect: unknown-value */}
      <Icon name="wallet-money" variant="duotone" size={24} />
      {/* expect: icon-bold-in-control */}
      <Button iconOnly variant="ghost" aria-label="Save claim"><Icon name="save-2" variant="bold" /></Button>
      {/* expect: icon-bold-in-control */}
      <Button><Icon name="add" variant="bold" /> Add dependant</Button>
      {/* expect: unknown-value, icon-bold-in-control */}
      <DropdownMenuItem><Icon name="eye" variant="solid" /> View claim</DropdownMenuItem>
      {/* expect: icon-label */}
      <a href="/notifications"><Icon name="notification" /></a>
      {/* expect: raw-svg */}
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /></svg>
      <Search />
      <CloseIcon />
      <LogoMark />
      {/* expect: raw-element */}
      <button onClick={onPay}>Pay contribution</button>
      {/* expect: raw-element, colour-literal, arbitrary-length */}
      <button className="h-[40px] rounded-[8px] bg-[#3725c7]">Submit claim</button>
      {/* expect: raw-element */}
      <input name="memberId" />
      {/* expect: raw-element */}
      <input type="email" name="email" />
      {/* expect: raw-element */}
      <input type="number" name="amount" />
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline">Actions</Button>
        </DropdownMenuTrigger>
        {/* expect: unknown-value */}
        <DropdownMenuContent align="center">
          <DropdownMenuItem>View claim</DropdownMenuItem>
          {/* expect: unknown-prop */}
          <DropdownMenuSeparator className="my-8" />
        </DropdownMenuContent>
      </DropdownMenu>
      {/* expect: unknown-prop */}
      <Fieldset label="Date of birth">
        <span>Day, month and year</span>
      </Fieldset>
      <span>{brandIndigo}</span>
      {/* expect: hand-gradient, unknown-class */}
      <div className="bg-gradient-to-r rounded-xl p-24">Your summary</div>
      {/* expect: hand-gradient */}
      <div className="rounded-xl p-24 [background-image:linear-gradient(0deg,var(--rssb-bg-primary),var(--rssb-bg-primary-hover))]">Promo</div>
      {/* expect: side-nav-logo */}
      <SideNavigationHeader title="Claims desk" subtitle="RSSB" />
      {/* expect: on-brand-surface */}
      <Button variant="on-brand">Start contributing</Button>
      {/* expect: unknown-component */}
      <TableRowActions label="claim CLM-0142" />
    </div>
  );
}
