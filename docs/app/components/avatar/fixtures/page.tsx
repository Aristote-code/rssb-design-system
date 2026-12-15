import type { Metadata } from "next";
import { Avatar, type AvatarKind, type AvatarSize } from "@/registry/ui/avatar";

/**
 * Test fixture (not in the nav, not indexed) for tests/avatar.test.mjs and the review screenshots:
 * every size x kind x content (initials, icon), one per [data-case] cell, plus names that test the
 * initials rule, a decorative avatar and the image path (an inline image that loads, one that fails).
 */
export const metadata: Metadata = { title: "Avatar fixtures", robots: { index: false } };

const SIZES: AvatarSize[] = ["2xs", "xs", "sm", "md", "lg", "xl"];
const KINDS: { kind: AvatarKind; name: string }[] = [
  { kind: "person", name: "Uwase Mutoni" },
  { kind: "organisation", name: "Umucyo Builders Ltd" },
];

/* A 1x1 transparent GIF (loads) and bytes that are not an image (fails), both inline: no request. */
const LOADS = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const FAILS = "data:image/png;base64,AAAA";

export default function AvatarFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 bg-page p-24 text-primary">
      <h1 className="text-heading-4">Avatar fixtures</h1>

      <section aria-label="Sizes by kind and content" data-case="grid" className="grid gap-16">
        {KINDS.flatMap(({ kind, name }) =>
          (["initials", "icon"] as const).map((content) => (
            <div key={`${kind}-${content}`} className="flex flex-wrap items-center gap-16" data-row={`${kind}-${content}`}>
              <span className="text-caption-medium text-secondary">
                {kind}, {content}
              </span>
              {SIZES.map((size) => (
                <span key={size} data-case={`${kind}-${content}-${size}`} className="inline-flex">
                  <Avatar size={size} kind={kind} name={content === "initials" ? name : undefined} />
                </span>
              ))}
            </div>
          )),
        )}
      </section>

      <section aria-label="Initials rule" className="flex flex-wrap items-center gap-16">
        <span data-case="one-word" className="inline-flex">
          <Avatar name="Mukamana" />
        </span>
        <span data-case="three-words" className="inline-flex">
          <Avatar name="Niyonshuti Kagaba Etienne" />
        </span>
        <span data-case="accented" className="inline-flex">
          <Avatar name="élise Ndayisaba" lang="fr" />
        </span>
        <span data-case="bracket" className="inline-flex">
          <Avatar name="(RSSB) Kigali branch" kind="organisation" />
        </span>
        <span data-case="spaces" className="inline-flex">
          <Avatar name="  Uwimana   Marie Claire " />
        </span>
        <span data-case="blank" className="inline-flex">
          <Avatar name="   " />
        </span>
      </section>

      <section aria-label="Accessibility" className="flex flex-wrap items-center gap-16">
        <span data-case="named" className="inline-flex">
          <Avatar name="Uwase Mutoni" />
        </span>
        <span data-case="decorative" className="inline-flex items-center gap-8">
          <Avatar size="xs" name="Uwase Mutoni" decorative />
          <span className="text-caption-medium">Uwase Mutoni</span>
        </span>
      </section>

      {/* One name per colour, in the order of the tints (blue ... green), and the same name twice. */}
      <section aria-label="Colour per person" className="flex flex-wrap items-center gap-16">
        {["Mugabo Robert", "Kamanzi Sandra", "Uwase Mutoni", "Uwimana Marie Claire", "Ingabire Marie", "Mutesi Aline", "Mugisha Eric", "Habimana Eric"].map((name, i) => (
          <span key={name} data-case={`tint-${i}`} className="inline-flex">
            <Avatar size="md" name={name} />
          </span>
        ))}
        <span data-case="tint-again" className="inline-flex">
          <Avatar size="xs" name=" uwase  MUTONI" decorative />
        </span>
      </section>

      <section aria-label="Image" className="flex flex-wrap items-center gap-16">
        <span data-case="image-loads" className="inline-flex">
          <Avatar name="Uwase Mutoni" src={LOADS} />
        </span>
        <span data-case="image-fails" className="inline-flex">
          <Avatar name="Uwase Mutoni" src={FAILS} />
        </span>
        <span data-case="image-fails-no-name" className="inline-flex">
          <Avatar kind="organisation" src={FAILS} />
        </span>
      </section>
    </main>
  );
}
