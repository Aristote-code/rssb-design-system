import { DocumentViewer } from "@/registry/ui/document-viewer";

/* Image pages: photos a site manager sent with an accident report, each with alt text. */
export function AccidentPhotos() {
  return (
    <DocumentViewer
      label="Photos sent with accident report ACC-2026-0311"
      pages={[
        { src: "/modal/evidence-scaffold.jpg", alt: "Scaffolding on the third floor, the guard rail missing on one side" },
        { src: "/modal/evidence-ladder.jpg", alt: "The ladder at the foot of the scaffolding, one rung broken" },
        { src: "/modal/evidence-floor.jpg", alt: "The concrete floor where the worker fell, marked with tape" },
      ]}
      downloadHref="#accident-photos.zip"
      fileName="ACC-2026-0311-photos.zip"
    />
  );
}
