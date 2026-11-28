import type { Metadata } from "next";
import { AvatarGroup } from "@/registry/ui/avatar-group";

/** Test fixture (not in the nav, not indexed): every size, the count, fewer than max, no tooltips, organisations and a translated count, one per [data-case] cell, for tests/avatar-group.test.mjs. */
export const metadata: Metadata = { title: "Avatar group fixtures", robots: { index: false } };

const six = [
  { name: "Uwase Mutoni" },
  { name: "Mugisha Eric" },
  { name: "Ingabire Diane" },
  { name: "Habimana Jean Paul" },
  { name: "Niyonsaba Grace" },
  { name: "Kayitesi Aline" },
];

export default function AvatarGroupFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Avatar group fixtures</h1>
      {(["xs", "sm", "md", "lg"] as const).map((size) => (
        <div key={size} data-case={`size-${size}`}>
          <AvatarGroup size={size} label={`Reviewers ${size}`} people={six} />
        </div>
      ))}
      <div data-case="few">
        <AvatarGroup label="Signatories" people={six.slice(0, 2)} />
      </div>
      <div data-case="exact">
        <AvatarGroup label="Four reviewers" people={six.slice(0, 4)} />
      </div>
      <div data-case="max6">
        <AvatarGroup label="Six places" max={6} people={[...six, { name: "Ndayisaba Patrick" }]} />
      </div>
      <div data-case="no-tooltips">
        <AvatarGroup label="Dependants" tooltips={false} people={six} />
      </div>
      <div data-case="organisations">
        <AvatarGroup label="Employers" people={[{ name: "Umucyo Builders Ltd", kind: "organisation" }, { name: "Bank of Kigali", kind: "organisation" }]} />
      </div>
      <div data-case="translated" lang="rw">
        <AvatarGroup label="Abasuzumye dosiye" people={six} text={{ more: "abandi {count}" }} />
      </div>
    </main>
  );
}
