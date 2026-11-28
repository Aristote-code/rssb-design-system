/**
 * RSSB illustration: no documents uploaded. A documents list with an upload area lifted in front.
 * While the main action (Upload document) is hovered or focused, the area turns solid indigo tint,
 * its upload icon goes and a file slides up into it. Decorative.
 */
import { BackCard, Bar, Canvas, DropZone, LiftedCard, Row } from "./parts";

export function NoDocumentsIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-documents" active={active} className={className}>
      <BackCard>
        <div className="flex items-center">
          <Bar w="32" />
          <Bar w="16" h="8" className="ms-auto" />
        </div>
        <Row w="40" />
        <Row w="32" />
        <Row w="40" />
        <Row w="24" />
      </BackCard>
      <LiftedCard className="top-48">
        <DropZone />
      </LiftedCard>
    </Canvas>
  );
}
