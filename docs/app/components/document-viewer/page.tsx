import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { CannotOpen } from "./_examples/cannot-open";
import { StatementViewer } from "./_examples/hero";
import { AccidentPhotos } from "./_examples/images";
import { EvidenceInDrawer } from "./_examples/in-drawer";
import { PreviewInModal } from "./_examples/in-modal";
import { LoadingDocument } from "./_examples/loading-pages";
import { WithoutThumbnails } from "./_examples/no-thumbnails";
import { OpenAtTotal } from "./_examples/open-at";
import { StatementImage } from "./_examples/single-page";
import { FrenchViewer } from "./_examples/translated";

export const metadata: Metadata = { title: "Document viewer" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "document-viewer", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
}

const usageCode = `import { DocumentViewer } from "@/components/ui/document-viewer";

export function MedicalReport({ pages }: { pages: { src: string; alt: string }[] }) {
  return (
    <DocumentViewer
      label="Medical report, CLM-2026-0142"
      pages={pages}
      downloadHref="/files/clm-2026-0142/medical-report.pdf"
      fileName="medical-report.pdf"
    />
  );
}`;

export default function DocumentViewerPage() {
  const examples: ComponentExample[] = [
    {
      id: "react-pages",
      title: "React pages",
      notes: [
        <><Code>pages=&#123;[&#123; content &#125;]&#125;</Code>: the product's own pages, laid out at 640 and scaled to the viewer. With <Code>thumbnails=&#123;false&#125;</Code> the pages show alone at any width.</>,
      ],
      code: source("no-thumbnails"),
      render: (
        <ExampleWidth id="react-pages" width="wide">
          <WithoutThumbnails />
        </ExampleWidth>
      ),
    },
    {
      id: "images",
      title: "Image pages",
      notes: [
        <><Code>pages=&#123;[&#123; src, alt &#125;]&#125;</Code>: what the server renders a PDF into, or scans and photos. Every image says what it shows in <Code>alt</Code>. From 640 wide, the thumbnail rail runs down the start.</>,
      ],
      a11y: "Each page is a group named \"Page 2 of 3\"; the thumbnail rail is one Tab stop, and the arrow keys, Home and End move between pages.",
      code: source("images"),
      render: (
        <ExampleWidth id="images" width="full">
          <AccidentPhotos />
        </ExampleWidth>
      ),
    },
    {
      id: "open-at",
      title: "Open at a page and zoom",
      notes: [
        <><Code>defaultPage</Code> and <Code>defaultZoom</Code> (0.5 to 2): open at the total on page 3, at 75%.</>,
      ],
      code: source("open-at"),
      render: (
        <ExampleWidth id="open-at" width="wide">
          <OpenAtTotal />
        </ExampleWidth>
      ),
    },
    {
      id: "single-page",
      title: "One page",
      notes: [
        "A single page: Previous and Next stay disabled and there is no rail.",
      ],
      code: source("single-page"),
      render: (
        <ExampleWidth id="single-page" width="wide">
          <StatementImage />
        </ExampleWidth>
      ),
    },
    {
      id: "loading",
      title: "Loading",
      notes: [
        <><Code>loading</Code>: two Skeleton sheets while the pages are fetched, &quot;Loading document&quot; read once, the toolbar disabled.</>,
      ],
      code: source("loading-pages"),
      render: (
        <ExampleWidth id="loading" width="wide">
          <LoadingDocument />
        </ExampleWidth>
      ),
    },
    {
      id: "error",
      title: "Cannot be shown",
      notes: [
        <><Code>error</Code> takes an EmptyState with the CouldNotLoad illustration and a way forward: Download stays in the toolbar and in the message.</>,
      ],
      code: source("cannot-open"),
      render: (
        <ExampleWidth id="error" width="wide">
          <CannotOpen />
        </ExampleWidth>
      ),
    },
    {
      id: "in-modal",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Member: statement preview in a Modal",
      notes: [
        <>A Modal <Code>size=&quot;xl&quot;</Code> with the viewer in its body; Print and Download PDF in the footer, so the toolbar keeps only pages and zoom.</>,
      ],
      code: source("in-modal"),
      render: (
        <ExampleWidth id="in-modal">
          <PreviewInModal />
        </ExampleWidth>
      ),
    },
    {
      id: "in-drawer",
      title: "Claims officer: evidence in a Drawer",
      notes: [
        "The photos sent with an accident report, beside the case, in a Drawer lg. Download is in the toolbar.",
      ],
      code: source("in-drawer"),
      render: (
        <ExampleWidth id="in-drawer">
          <EvidenceInDrawer />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "French",
      notes: [
        <><Code>text</Code> gives the toolbar's words and the page count from the translation files.</>,
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="full">
          <FrenchViewer />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="document-viewer"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="full">
            <StatementViewer />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/medical-report.tsx",
        code: usageCode,
        intro: "Use a DocumentViewer to show a document's pages inside the product: a statement, a medical report sent with a claim, a scanned ID. It moves between pages, zooms, prints and downloads. On a page, in a Modal (document preview) or in a Drawer beside a case.",
        guidance: [
          "Name it with label: the document's title or file name.",
          "Pages are images (what the server renders a PDF into, scans and photos, each with alt text) or React content.",
          "Offer Download whenever the file can be kept; Print when people need paper. In a Modal, put them in ModalFooter instead of the toolbar.",
          "Show loading while pages are fetched, and an EmptyState with Download when the file cannot be shown.",
          "A list of files is DocumentItems; their View opens the viewer.",
        ],
      }}
      examples={examples}
    />
  );
}
