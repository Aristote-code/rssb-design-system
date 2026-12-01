import type { Metadata } from "next";
import { NoClaimsIllustration } from "@/registry/illustrations";
import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";
import { BackCases } from "./back-cases";

/** Test fixture (not in the nav, not indexed): every slot of the page header, one per [data-case] cell, for tests/page-header.test.mjs. */
export const metadata: Metadata = { title: "Page header fixtures", robots: { index: false } };

const actions = (
  <>
    <Button variant="outline">Export list</Button>
    <Button>New application</Button>
  </>
);

export default function PageHeaderFixtures() {
  return (
    <main id="main" className="flex flex-col gap-48 p-24">
      <p className="m-0 text-caption-regular text-secondary">Page header fixtures (each case is its own page header; the first is the page title)</p>
      <div data-case="title">
        <PageHeader title="Benefits" />
      </div>
      <div data-case="full">
        <PageHeader backHref="#applications" backLabel="Applications" titleAs="h2" title="Pension applications" description="Review applications sent by members." actions={actions} />
      </div>
      <div data-case="breadcrumbs">
        <PageHeader
          titleAs="h2"
          breadcrumbs={
            <Breadcrumbs>
              <BreadcrumbItem href="#claims">Claims</BreadcrumbItem>
              <BreadcrumbItem>CLM-2026-0142</BreadcrumbItem>
            </Breadcrumbs>
          }
          title="CLM-2026-0142"
        />
      </div>
      <div data-case="hide-title">
        <PageHeader titleAs="h2" title="Pension applications" hideTitle />
      </div>
      <div data-case="divider">
        <PageHeader titleAs="h2" title="Kamikazi Eliane" divider />
      </div>
      <div data-case="record">
        <PageHeader
          titleAs="h2"
          avatar={<Avatar size="xl" name="Chantal Maombi" decorative />}
          title="Chantal Maombi"
          description="Deceased member"
          badge={
            <Badge size="md" variant="primary" showIcon>
              In review
            </Badge>
          }
          meta={["Case ID OH260600010", "Automobile accident"]}
          actions={<Button>Approve benefit</Button>}
        />
      </div>
      <div data-case="record-icon">
        <PageHeader
          titleAs="h2"
          icon="health"
          title="Occupational hazard claim"
          badge={
            <Badge size="md" variant="primary" showIcon>
              In review
            </Badge>
          }
          meta={["Case ID OH260600011", "Opened 3 November 2026"]}
        />
      </div>
      <div data-case="long" lang="fr">
        <PageHeader
          titleAs="h2"
          backHref="#demandes"
          backLabel="Retour aux demandes de pension de survivant"
          avatar={<Avatar size="xl" name="Habimana Jean Bosco" decorative />}
          title="Demande de pension de survivant pour les ayants droit du membre décédé"
          badge={<Badge size="md" variant="warning" showIcon>Modifications demandées</Badge>}
          description="Vérifiez les informations du membre décédé, puis choisissez la part de chaque ayant droit."
          meta={["Numéro RSSB 11998800234", "Pension de survivant", "Conjoint"]}
          actions={
            <>
              <Button variant="outline">Enregistrer le brouillon</Button>
              <Button>Envoyer la demande</Button>
            </>
          }
        />
      </div>
      <BackCases />
      <div data-case="intro">
        <PageHeader titleAs="h2" title="Pension services" description="Apply for your pension, ask for your contributions back or send your life certificate." illustration={<NoClaimsIllustration />} actions={<Button>Apply for your pension</Button>} />
      </div>
    </main>
  );
}
