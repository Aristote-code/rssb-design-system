import type { Metadata } from "next";
import { Badge, badgeStatusVariants, type BadgeSize, type BadgeStatus, type BadgeVariant } from "@/registry/ui/badge";

/**
 * Test fixture (not in the nav, not indexed): every Badge variant x size, with and without its icon,
 * one per [data-case] cell, plus counts, long translated labels and a badge in a narrow row, for
 * tests/badge.test.mjs and the review screenshots. A badge has no interactive state.
 */
export const metadata: Metadata = { title: "Badge fixtures", robots: { index: false } };

const VARIANTS: { id: BadgeVariant; label: string }[] = [
  { id: "neutral", label: "Dependant" },
  { id: "primary", label: "In review" },
  { id: "success", label: "Paid" },
  { id: "warning", label: "Due soon" },
  { id: "error", label: "Overdue" },
];
const SIZES: BadgeSize[] = ["sm", "md"];

export default function BadgeFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 text-primary">
      <h1 className="text-heading-4">Badge fixtures</h1>
      {SIZES.map((size) => (
        <section key={size} aria-label={`Size ${size}`} className="grid gap-12">
          <h2 className="text-content-bold">Size {size}</h2>
          <div className="flex flex-wrap items-center gap-8">
            {VARIANTS.map((v) => (
              <div key={v.id} data-case={`${v.id}-${size}`}>
                <Badge variant={v.id} size={size}>
                  {v.label}
                </Badge>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-8">
            {VARIANTS.map((v) => (
              <div key={v.id} data-case={`${v.id}-${size}-icon`}>
                <Badge variant={v.id} size={size} showIcon>
                  {v.label}
                </Badge>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-8">
            {VARIANTS.map((v) => (
              <div key={v.id} data-case={`${v.id}-${size}-dot`}>
                <Badge variant={v.id} size={size} showDot>
                  {v.label}
                </Badge>
              </div>
            ))}
          </div>
        </section>
      ))}
      <section aria-label="Case statuses" className="grid gap-12">
        <h2 className="text-content-bold">Case statuses</h2>
        <div className="flex flex-wrap items-center gap-8">
          {(Object.keys(badgeStatusVariants) as BadgeStatus[]).map((status) => (
            <div key={status} data-case={`status-${status}`}>
              <Badge variant={badgeStatusVariants[status]} showDot>
                {status}
              </Badge>
            </div>
          ))}
        </div>
      </section>
      <section aria-label="Solid" className="grid gap-12">
        <h2 className="text-content-bold">Solid</h2>
        <div className="flex flex-wrap items-center gap-12">
          {(["neutral", "primary", "success", "warning", "error"] as BadgeVariant[]).map((v) => (
            <div key={v} data-case={`solid-${v}`}>
              <Badge variant={v} appearance="solid">
                Solid {v}
              </Badge>
            </div>
          ))}
          <div data-case="solid-error-icon">
            <Badge variant="error" appearance="solid" size="md" showIcon>
              Overdue
            </Badge>
          </div>
          <div data-case="solid-primary-dot">
            <Badge variant="primary" appearance="solid" showDot>
              3 new
            </Badge>
          </div>
        </div>
      </section>
      <section aria-label="Default props" className="grid gap-12">
        <h2 className="text-content-bold">Defaults</h2>
        <div data-case="default">
          <Badge>Not sent</Badge>
        </div>
      </section>
      <section aria-label="Counts" className="grid gap-12">
        <h2 className="text-content-bold">Counts</h2>
        <p data-case="count" className="flex items-center gap-8 text-content-bold">
          Messages{" "}
          <Badge size="sm" variant="primary">
            3<span className="sr-only"> new</span>
          </Badge>
        </p>
        <p data-case="count-single" className="flex items-center gap-8 text-content-bold">
          Claims{" "}
          <Badge size="sm" variant="primary">
            1<span className="sr-only"> new</span>
          </Badge>
        </p>
      </section>
      <section aria-label="Long labels" className="grid gap-12">
        <h2 className="text-content-bold">Long labels</h2>
        <div data-case="long-fr" lang="fr" className="flex flex-wrap items-center gap-8">
          <span className="text-content-regular">Demande de pension de vieillesse</span>
          <Badge size="md" variant="primary" showIcon>
            En cours d&apos;examen
          </Badge>
        </div>
        <div data-case="long-rw" lang="rw" className="flex flex-wrap items-center gap-8">
          <span className="text-content-regular">Umusanzu wa Nzeri 2026</span>
          <Badge variant="error">
            Byarengeje igihe
          </Badge>
        </div>
        <div data-case="narrow" lang="rw" className="flex w-control-lg-height flex-wrap items-center gap-8">
          <Badge size="sm" variant="error">
            Byarengeje igihe
          </Badge>
        </div>
      </section>
      <section aria-label="Pass-through" className="grid gap-12">
        <h2 className="text-content-bold">Attributes</h2>
        <div data-case="attrs">
          <Badge id="claim-status" title="Claim status" className="ms-8" variant="success">
            Approved
          </Badge>
        </div>
      </section>
    </main>
  );
}
