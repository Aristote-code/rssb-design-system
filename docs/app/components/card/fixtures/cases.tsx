"use client";

import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardMedia, CardSelectable, CardTitle, type CardPadding, type CardVariant } from "@/registry/ui/card";
import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";
import { FieldTextProvider } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";
import { Radio, RadioGroup, type RadioSize } from "@/registry/ui/radio";

const VARIANTS: CardVariant[] = ["outline", "subtle"];
const PADDINGS: CardPadding[] = ["responsive", "md"];

/** Every variant x padding, with every slot: eyebrow, title, description, body, action, footer. */
function SurfaceCase({ variant, padding }: { variant: CardVariant; padding: CardPadding }) {
  return (
    <div data-case={`${variant}-${padding}`}>
      <Card variant={variant} padding={padding}>
        <CardHeader eyebrow="Pension" action={<Button variant="tertiary" size="sm">Change</Button>}>
          <CardTitle>November 2026 contribution</CardTitle>
          <CardDescription>Declared by Inyange Industries Ltd</CardDescription>
        </CardHeader>
        <p className="m-0 text-content-regular text-primary">RWF 45,000 due by 15 December</p>
        <CardFooter>
          <Button variant="link" size="sm" trailingIcon="arrow-right">
            Pay contribution
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

function SelectableRadios({ size, state }: { size: RadioSize; state: "default" | "checked" | "error" | "disabled" | "option-disabled" }) {
  return (
    <div data-case={`radio-${size}-${state}`}>
      <RadioGroup
        legend={`Payment method (${size}, ${state})`}
        hint="You can change this later"
        name={`fx-radio-${size}-${state}`}
        size={size}
        required
        defaultValue={state === "checked" || state === "disabled" ? "momo" : undefined}
        error={state === "error" ? "Select how you want to pay" : undefined}
        disabled={state === "disabled"}
      >
        <CardSelectable>
          <Radio value="momo" label="Mobile money" description="MTN or Airtel, paid at once" />
        </CardSelectable>
        <CardSelectable>
          <Radio value="bank" label="Bank transfer" description="Takes up to 2 working days" disabled={state === "option-disabled"} />
        </CardSelectable>
        <CardSelectable>
          <Radio value="card" label="Bank card" />
        </CardSelectable>
      </RadioGroup>
    </div>
  );
}

export function CardCases() {
  return (
    <main id="main" className="flex flex-col gap-32 bg-page p-24">
      <h1 className="m-0 text-heading-4 text-primary">Card fixtures</h1>

      <h2 className="m-0 text-feature-bold text-primary">Static cards</h2>
      {VARIANTS.flatMap((v) => PADDINGS.map((p) => <SurfaceCase key={`${v}-${p}`} variant={v} padding={p} />))}

      <div data-case="nested">
        <Card>
          <CardHeader>
            <CardTitle as="h2" size="lg">
              Employer account
            </CardTitle>
          </CardHeader>
          <Card variant="subtle" padding="md">
            <CardHeader>
              <CardTitle>Registered employees</CardTitle>
            </CardHeader>
            <p className="m-0 text-content-regular text-primary">128</p>
          </Card>
        </Card>
      </div>

      <div data-case="subtle-in-card">
        <Card>
          <CardHeader>
            <CardTitle>Inyange Industries Ltd</CardTitle>
            <CardDescription>Employer number 1002 3456</CardDescription>
          </CardHeader>
          <Card variant="subtle" padding="md">
            <dl className="m-0 grid gap-8">
              <div className="flex flex-wrap justify-between gap-x-16">
                <dt className="text-caption-regular text-secondary">Registered employees</dt>
                <dd className="m-0 text-caption-medium text-primary">128</dd>
              </div>
            </dl>
          </Card>
        </Card>
      </div>

      <div data-case="title-sizes" className="grid gap-16">
        <Card>
          <CardHeader>
            <CardTitle size="md">Title md</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle size="lg" as="h2">
              Title lg
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div data-case="section">
        <Card as="section">
          <CardHeader>
            <CardTitle as="h2">Your dependants</CardTitle>
          </CardHeader>
          <p className="m-0 text-content-regular text-primary">Uwase Diane, daughter</p>
        </Card>
      </div>

      <h2 className="m-0 text-feature-bold text-primary">Link cards</h2>
      <div data-case="link" className="grid gap-16">
        <Card>
          <CardHeader eyebrow="Medical insurance">
            <CardTitle href="#claim-0142">Claim CLM-2026-0142</CardTitle>
            <CardDescription>Submitted on 3 November 2026</CardDescription>
          </CardHeader>
        </Card>
        <Card variant="subtle">
          <CardHeader>
            <CardTitle href="#statements">Statements</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div data-case="link-with-action">
        <Card>
          {/* A link card with an action: the action is dropped (and a dev warning names it). */}
          <CardHeader action={<Button variant="tertiary" size="sm">Change</Button>}>
            <CardTitle href="#x">Link card with an action</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <h2 className="m-0 text-feature-bold text-primary">Selectable cards</h2>
      {(["md", "sm"] as RadioSize[]).flatMap((size) =>
        (["default", "checked", "error", "disabled", "option-disabled"] as const).map((state) => <SelectableRadios key={`${size}-${state}`} size={size} state={state} />),
      )}

      <div data-case="radio-reveal">
        <RadioGroup legend="Where should we send your refund?" name="fx-reveal" required>
          <CardSelectable>
            <Radio value="momo" label="Mobile money" reveal={<Input label="Mobile money number" type="tel" name="fx-reveal-momo" required />} />
          </CardSelectable>
          <CardSelectable>
            <Radio value="bank" label="Bank account" />
          </CardSelectable>
        </RadioGroup>
      </div>

      <div data-case="radio-grid">
        <RadioGroup legend="Plan" name="fx-grid" required>
          <div className="grid gap-12 sm:grid-cols-2">
            <CardSelectable>
              <Radio value="basic" label="Basic" description="RWF 2,000 a month" />
            </CardSelectable>
            <CardSelectable>
              <Radio value="plus" label="Plus" description="RWF 5,000 a month" />
            </CardSelectable>
          </div>
        </RadioGroup>
      </div>

      <div data-case="checkbox">
        <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" name="fx-benefits" defaultValue={["pension"]} required>
          <CardSelectable>
            <Checkbox value="pension" label="Old-age pension" description="Paid each month from the age of 60" />
          </CardSelectable>
          <CardSelectable>
            <Checkbox value="maternity" label="Maternity leave benefit" description="12 weeks, paid to the mother" />
          </CardSelectable>
          <CardSelectable>
            <Checkbox value="injury" label="Occupational injury" description="Not open to you yet" disabled />
          </CardSelectable>
        </CheckboxGroup>
      </div>

      <div data-case="long" lang="fr">
        <FieldTextProvider text={{ optional: "(Facultatif)", errorPrefix: "Erreur :" }}>
          <div className="grid gap-16">
            <Card>
              <CardHeader eyebrow="Assurance maladie communautaire" action={<Button variant="tertiary" size="sm">Modifier</Button>}>
                <CardTitle>Cotisation de novembre 2026 pour les membres du ménage</CardTitle>
                <CardDescription>Déclarée par votre employeur, la Coopérative des producteurs de thé de Rubaya</CardDescription>
              </CardHeader>
              <CardFooter>
                <Button variant="link" size="sm" trailingIcon="arrow-right">
                  Payer la cotisation
                </Button>
              </CardFooter>
            </Card>
            <RadioGroup legend="Comment souhaitez-vous recevoir votre pension de retraite ?" name="fx-long" required>
              <CardSelectable>
                <Radio value="momo" label="Argent mobile (MTN Mobile Money ou Airtel Money)" description="Versée le 25 de chaque mois sur le numéro enregistré à votre nom" />
              </CardSelectable>
              <CardSelectable>
                <Radio value="bank" label="Virement sur un compte bancaire" />
              </CardSelectable>
            </RadioGroup>
          </div>
        </FieldTextProvider>
      </div>
      <div data-case="radio-icon">
        <RadioGroup legend="Where should we pay your pension?" name="fx-radio-icon" defaultValue="bk" required>
          <CardSelectable icon="bank" price="Current account">
            <Radio value="bk" label="Bank of Kigali, account ending 4521" description="Used for your last 12 payments" />
          </CardSelectable>
          <CardSelectable icon="wallet-money">
            <Radio
              value="momo"
              label="MTN Mobile Money"
              description="Paid the same day"
              reveal={<Input label="Mobile money number" name="fx-icon-momo" type="tel" required />}
            />
          </CardSelectable>
          <CardSelectable icon="card">
            <Radio value="card" label="Bank card" description="Not available for pensions" disabled />
          </CardSelectable>
        </RadioGroup>
      </div>
      <div data-case="radio-icon-sm">
        <RadioGroup legend="Plan (sm)" name="fx-radio-icon-sm" size="sm" required>
          <CardSelectable icon="wallet" price="RWF 1,000 a month">
            <Radio value="starter" label="Starter" description="Long-term savings" />
          </CardSelectable>
        </RadioGroup>
      </div>
      <div data-case="checkbox-price">
        <CheckboxGroup legend="Which schemes does this employee join?" name="fx-checkbox-price" defaultValue={["pension"]} required>
          <CardSelectable price="6% of gross salary">
            <Checkbox value="pension" label="Pension" description="3% from the employee and 3% from you" />
          </CardSelectable>
          <CardSelectable price="2% of gross salary">
            <Checkbox value="occupational" label="Occupational hazards" />
          </CardSelectable>
          <CardSelectable icon="health" price="15% of basic salary">
            <Checkbox value="medical" label="Medical scheme" disabled />
          </CardSelectable>
        </CheckboxGroup>
      </div>
      <div data-case="media-top" className="max-w-measure-narrow">
        <Card as="article" media={<CardMedia src="/modal/evidence-scaffold.jpg" decorative />}>
          <CardHeader>
            <CardTitle href="#site-safety">Site safety checks start in January</CardTitle>
            <CardDescription>28 Nov 2026</CardDescription>
          </CardHeader>
        </Card>
      </div>
      <div data-case="media-start">
        <Card media={<CardMedia src="/modal/evidence-ladder.jpg" ratio="4:3" alt="A ladder against a wall on a building site" />} mediaPosition="start">
          <CardHeader eyebrow="Occupational hazards">
            <CardTitle>Report an accident at work</CardTitle>
            <CardDescription>Tell us within 8 days: what happened, where, and who was hurt.</CardDescription>
          </CardHeader>
        </Card>
      </div>
      <div data-case="media-subtle" className="max-w-measure-narrow">
        <Card variant="subtle" media={<CardMedia src="/modal/evidence-floor.jpg" ratio="4:3" alt="A wet floor sign on a tiled corridor" />}>
          <CardHeader>
            <CardTitle>Wet floors cause one fall in three</CardTitle>
          </CardHeader>
        </Card>
      </div>
    </main>
  );
}
