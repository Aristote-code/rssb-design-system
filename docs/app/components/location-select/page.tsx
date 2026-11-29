import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { FacilityDistrict } from "./_examples/depth-district";
import { WorkplaceSector } from "./_examples/depth-sector";
import { WithError } from "./_examples/error";
import { Filled } from "./_examples/filled";
import { WhereYouLive } from "./_examples/hero";
import { InjuryPlace } from "./_examples/injury";
import { LocationRw } from "./_examples/translated";
import { LocationFr } from "./_examples/translated-fr";

export const metadata: Metadata = { title: "Location select" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "location-select", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/").trimEnd();
}

const usageCode = `"use client";
import { LocationSelect } from "@/components/ui/location-select";
import { places } from "@/lib/reference-data"; // the service's list of provinces, districts, sectors, cells and villages

export function HomeAddress() {
  return <LocationSelect legend="Where do you live?" hint="As on your National ID" required name="home" data={places} />;
}`;

export default function LocationSelectPage() {
  const examples: ComponentExample[] = [
    {
      id: "filled",
      title: "Every level chosen",
      notes: ["Province beside District, Sector beside Cell, Village under them from 640; one per row below."],
      code: source("filled"),
      render: (
        <ExampleWidth id="filled" width="wide">
          <Filled />
        </ExampleWidth>
      ),
    },
    {
      id: "depth-sector",
      title: "Down to the sector",
      notes: [<><Code>depth=&quot;sector&quot;</Code>: most forms stop at the sector. Choosing another district empties the sector.</>],
      code: source("depth-sector"),
      render: (
        <ExampleWidth id="depth-sector" width="wide">
          <WorkplaceSector />
        </ExampleWidth>
      ),
    },
    {
      id: "depth-district",
      title: "District only",
      notes: [<><Code>depth=&quot;district&quot;</Code> for a filter or a facility's district. Not required, so the legend says (Optional).</>],
      code: source("depth-district"),
      render: (
        <ExampleWidth id="depth-district" width="wide">
          <FacilityDistrict />
        </ExampleWidth>
      ),
    },
    {
      id: "error",
      title: "Error",
      notes: [<>The group's <Code>error</Code> under the fields; <Code>invalidLevels</Code> marks the level to fix.</>],
      code: source("error"),
      render: (
        <ExampleWidth id="error" width="wide">
          <WithError />
        </ExampleWidth>
      ),
    },
    {
      id: "injury",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Employer: where the accident happened",
      notes: ["Down to the cell in a workplace injury report, checked on Continue."],
      code: source("injury"),
      render: (
        <ExampleWidth id="injury" width="wide">
          <InjuryPlace />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda",
      notes: [<><Code>language=&quot;rw&quot;</Code> shows the provinces' Kinyarwanda names; <Code>text</Code> gives the labels and hints.</>],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="wide">
          <LocationRw />
        </ExampleWidth>
      ),
    },
    {
      id: "translated-fr",
      title: "French",
      code: source("translated-fr"),
      render: (
        <ExampleWidth id="translated-fr" width="wide">
          <LocationFr />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="location-select"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="wide">
            <WhereYouLive />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/register/address.tsx",
        code: usageCode,
        intro: "Use a Location select for a Rwandan address: Province, District, Sector, Cell and Village, each chosen from the one above. The examples use sample data: every province and district, but sectors for five districts and cells and villages for three sectors only.",
        guidance: [
          "Pass the service's reference data as data; never type the places into the screen.",
          "Stop at the level the service needs with depth (most forms: sector).",
          "A single district or sector on its own (a filter) is a Select or Combobox.",
          "An address outside Rwanda is a set of Inputs.",
        ],
      }}
      examples={examples}
    />
  );
}
