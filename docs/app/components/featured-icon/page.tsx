import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { FeaturedIcon, type FeaturedIconSize } from "@/registry/ui/featured-icon";
import { OverduePayment } from "./_examples/drawer-header";
import { FeaturedIconStyles } from "./_examples/hero";
import { RemoveDependant } from "./_examples/modal-header";
import { ClaimStatusRows } from "./_examples/record-status";
import { ServiceCards } from "./_examples/service-cards";
import { SettingsRows } from "./_examples/settings-rows";
import { RingSizes } from "./_examples/ring-sizes";
import { EmployerFigures } from "./_examples/stat-tiles";
import { ClaimSent } from "./_examples/success-notice";
import { TranslatedCard } from "./_examples/translated";
import { LightTones } from "./_examples/variant-light";
import { OutlineTones } from "./_examples/variant-outline";
import { RingTones } from "./_examples/variant-ring";
import { SolidTones } from "./_examples/variant-solid";

export const metadata: Metadata = { title: "Featured icon" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "featured-icon", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
}

const usageCode = `import { FeaturedIcon } from "@/components/ui/featured-icon";

export function PaymentsCardIcon() {
  return <FeaturedIcon icon="wallet-money" variant="outline" />;
}`;

export default function FeaturedIconPage() {
  const examples: ComponentExample[] = [
    {
      id: "variant-light",
      title: "Light",
      notes: [
        "The default: a tinted circle (bg-<tone>-subtle) with a bulk (two-tone) icon in the tone's colour. The quiet choice for cards, list rows and timeline events.",
      ],
      code: source("variant-light"),
      render: (
        <ExampleWidth id="variant-light">
          <LightTones />
        </ExampleWidth>
      ),
    },
    {
      id: "variant-ring",
      title: "Ring",
      notes: [
        <>A tinted circle around a solid circle holding a bold 16 icon in the on-colour. The <Code>ModalHeader</Code> (xl) and <Code>DrawerHeader</Code> (lg) icon, and a centred notice.</>,
      ],
      code: source("variant-ring"),
      render: (
        <ExampleWidth id="variant-ring">
          <RingTones />
        </ExampleWidth>
      ),
    },
    {
      id: "variant-solid",
      title: "Solid",
      notes: [
        "A solid square with a bold icon in the on-colour, radius-md up to md, radius-lg at lg, radius-xl at xl. A strong mark beside a figure in a dense row. neutral has no solid fill of its own and draws bg-muted-hover.",
      ],
      code: source("variant-solid"),
      render: (
        <ExampleWidth id="variant-solid">
          <SolidTones />
        </ExampleWidth>
      ),
    },
    {
      id: "variant-outline",
      title: "Outline",
      notes: [
        "A white square with a border-default edge and a bulk icon in the tone's colour, as the icon shell of a selectable Card. For service and feature cards.",
      ],
      code: source("variant-outline"),
      render: (
        <ExampleWidth id="variant-outline">
          <OutlineTones />
        </ExampleWidth>
      ),
    },
    {
      id: "ring-sizes",
      title: "Ring sizes",
      notes: [
        "A ring always holds a bold 16 icon: in a 24 solid circle at sm, md and lg (lg is the Drawer header), in a 32 circle at xl (the Modal header). The Sizes table below shows the light holder at every size: icons 16, 20, 24 and 24.",
      ],
      code: source("ring-sizes"),
      render: (
        <ExampleWidth id="ring-sizes">
          <RingSizes />
        </ExampleWidth>
      ),
    },
    {
      id: "modal-header",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Modal header",
      notes: [
        <><Code>ModalHeader</Code>'s <Code>icon</Code> is a FeaturedIcon (ring, xl); <Code>iconTone=&quot;error&quot;</Code> matches the destructive-confirm Button.</>,
      ],
      code: source("modal-header"),
      render: (
        <ExampleWidth id="modal-header">
          <RemoveDependant />
        </ExampleWidth>
      ),
    },
    {
      id: "drawer-header",
      title: "Drawer header",
      notes: [
        <><Code>DrawerHeader</Code>'s <Code>icon</Code> is a FeaturedIcon (ring, lg), beside the title. Warning: a payment the employer can still make.</>,
      ],
      code: source("drawer-header"),
      render: (
        <ExampleWidth id="drawer-header">
          <OverduePayment />
        </ExampleWidth>
      ),
    },
    {
      id: "service-cards",
      title: "Member home: services",
      notes: [
        "Outline md icons above each card's title tell the services apart at a glance; the title names them.",
      ],
      code: source("service-cards"),
      render: (
        <ExampleWidth id="service-cards" width="wide">
          <ServiceCards />
        </ExampleWidth>
      ),
    },
    {
      id: "settings-rows",
      title: "Account settings",
      notes: [
        "Light sm icons at the start of each settings row, level with its two lines of text.",
      ],
      code: source("settings-rows"),
      render: (
        <ExampleWidth id="settings-rows" width="form">
          <SettingsRows />
        </ExampleWidth>
      ),
    },
    {
      id: "success-notice",
      title: "Claim sent",
      notes: [
        "A centred notice after a task: a success ring at xl over the title, the next step under it.",
      ],
      code: source("success-notice"),
      render: (
        <ExampleWidth id="success-notice" width="form">
          <ClaimSent />
        </ExampleWidth>
      ),
    },
    {
      id: "stat-tiles",
      title: "Employer dashboard figures",
      notes: [
        "Solid sm icons beside each figure; the label under the figure says what it is.",
      ],
      code: source("stat-tiles"),
      render: (
        <ExampleWidth id="stat-tiles" width="wide">
          <EmployerFigures />
        </ExampleWidth>
      ),
    },
    {
      id: "record-status",
      title: "Claims queue",
      notes: [
        "The tone repeats the status the Badge prints. Colour alone never carries it.",
      ],
      code: source("record-status"),
      render: (
        <ExampleWidth id="record-status" width="form">
          <ClaimStatusRows />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda card",
      notes: [
        "Longer Kinyarwanda words wrap beside the icon, which keeps its size and stays level with the first line.",
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="form">
          <TranslatedCard />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="featured-icon"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <FeaturedIconStyles />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/payments/payments-card-icon.tsx",
        code: usageCode,
        intro: "Use a FeaturedIcon beside or above a title to say what a surface is about: a card, a list row, a timeline event, a notice. Modal and Drawer headers draw their icon with it. It is decorative: the title next to it carries the meaning.",
        guidance: [
          "Pick the icon for the subject (receipt-text for a claim), not for decoration.",
          "light in cards, lists and timelines; ring in Modal and Drawer headers and centred notices; outline on service cards; solid beside a figure in a dense row.",
          "The tone matches the meaning and the main action: error only with a destructive action, success when something is done.",
          "One size per list: sm beside one or two lines of caption text, md on a card, lg in a Drawer header, xl in a Modal header.",
          "Never a FeaturedIcon as a button, a status on its own, or a person (Avatar).",
        ],
      }}
      examples={examples}
      cell={({ size }) => <FeaturedIcon icon="receipt-text" size={(size as FeaturedIconSize | undefined) ?? "md"} />}
    />
  );
}
