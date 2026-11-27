import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardSelectable, CardTitle } from "@/registry/ui/card";
import { FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Radio, RadioGroup } from "@/registry/ui/radio";

const rw: Partial<FieldText> = { optional: "(Si ngombwa)", errorPrefix: "Ikosa:" };

export function ContributionTranslated() {
  return (
    <div className="grid gap-32">
      <div lang="fr">
        <Card>
          <CardHeader
            eyebrow="Assurance maladie communautaire"
            action={
              <Button variant="tertiary" size="sm">
                Modifier
              </Button>
            }
          >
            <CardTitle>Cotisation de novembre 2026 pour les membres de votre ménage</CardTitle>
            <CardDescription>Déclarée par la Coopérative des producteurs de thé de Rubaya</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild variant="link" size="sm" trailingIcon="arrow-right">
              <a href="#payer">Payer la cotisation</a>
            </Button>
          </CardFooter>
        </Card>
      </div>
      <FieldTextProvider text={rw}>
        <div lang="rw">
          <RadioGroup legend="Ni gute wifuza guhabwa pansiyo yawe?" name="pensionPaymentRw" required>
            <CardSelectable>
              <Radio value="momo" label="Kuri MTN Mobile Money cyangwa Airtel Money" description="Nimero ya telefoni igomba kuba yanditse mu mazina yawe" />
            </CardSelectable>
            <CardSelectable>
              <Radio value="bank" label="Kuri konti ya banki iri mu mazina yawe" />
            </CardSelectable>
          </RadioGroup>
        </div>
      </FieldTextProvider>
    </div>
  );
}
