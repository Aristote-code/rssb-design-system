import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { SideNavigationFoot } from "./_examples/align-start";
import { ClaimsOfficerHeader } from "./_examples/claims-officer";
import { ControlledMenu } from "./_examples/controlled";
import { EmployerPortalHeader } from "./_examples/employer-portal";
import { HealthFacilityHeader } from "./_examples/health-facility";
import { AccountMenu } from "./_examples/hero";
import { WithLanguage } from "./_examples/language";
import { LongNameAndRole } from "./_examples/long";
import { MemberPortalHeader } from "./_examples/member-portal";
import { NameAndRole } from "./_examples/name-and-role";
import { NameOnly } from "./_examples/name-only";
import { WithStatus } from "./_examples/status";
import { WithOrganisation } from "./_examples/organisation";
import { PensionerMenu } from "./_examples/pensioner";
import { InThreeLanguages } from "./_examples/translated";

export const metadata: Metadata = { title: "User chip" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "user-chip", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import Link from "next/link";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function AccountChip({ user, onSignOut }: { user: { name: string; role: string; employer: string }; onSignOut: () => void }) {
  return (
    <UserChip name={user.name} role={user.role} organisation={user.employer}>
      <DropdownMenuItem leadingIcon="profile-circle" asChild>
        <Link href="/profile">Profile</Link>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="logout" onSelect={onSignOut}>
        Sign out
      </DropdownMenuItem>
    </UserChip>
  );
}`;

export default function UserChipPage() {
  const examples: ComponentExample[] = [
    /* ---- Content ---- */
    {
      id: "name-and-role",
      title: "Name and role",
      notes: [
        "The name over the person's role in this product, beside an md avatar with their initials and a chevron, drawn as the Outline Button: 48 tall, bg-surface with a soft edge. Open it: the menu starts with the same person, then the items.",
        "Below 640 the chip shows only the avatar and the chevron.",
      ],
      a11y: 'A button named by the person\'s name and described by the role: "Habimana Eric, menu button, collapsed, Member". Enter, Space or ArrowDown open the menu on the first item, ArrowUp on the last; Escape returns focus to the chip.',
      code: source("name-and-role"),
      render: <ExampleWidth id="name-and-role"><NameAndRole /></ExampleWidth>,
    },
    {
      id: "name-only",
      title: "Name only",
      notes: ["Leave role out where the product has one kind of user. The chip keeps its height; the name sits in the middle."],
      code: source("name-only"),
      render: <ExampleWidth id="name-only"><NameOnly /></ExampleWidth>,
    },
    {
      id: "status",
      title: "With a status",
      notes: [
        'status puts what a member needs to see on every page in the role\'s place: a dot in the tone\'s colour (success, warning or neutral) and the words in text-secondary, "RAMA eligible", "Cover ends 30 Dec". The role moves to the menu. The dot is never alone: the words are always there.',
        'Only for member products, and only for a standing fact about the person (cover active, cover suspended). Never a notification ("3 new messages"): that is the Top bar\'s notifications.',
      ],
      a11y: 'The words are part of the chip\'s name: "Julie Ineza, RAMA eligible, menu button"; the role is read as its description. The dot is decorative.',
      code: source("status"),
      render: <ExampleWidth id="status" width="fit"><WithStatus /></ExampleWidth>,
    },
    {
      id: "organisation",
      title: "With an organisation",
      notes: ["organisation names who the person acts for. It shows only in the menu, under the role, so the chip stays short."],
      a11y: "The organisation is also part of the chip's description, so screen readers hear it before opening the menu.",
      code: source("organisation"),
      render: <ExampleWidth id="organisation"><WithOrganisation /></ExampleWidth>,
    },
    {
      id: "long",
      title: "Long name and role",
      notes: [
        "Here the layout gives the chip 320 across. The name and the role end in an ellipsis and the chevron stays in place; open the menu to read them whole, wrapped.",
        "Never fix the chip's width: give it the room the layout can spare.",
      ],
      code: source("long"),
      render: <ExampleWidth id="long" width="field"><LongNameAndRole /></ExampleWidth>,
    },
    {
      id: "language",
      title: "With a language choice",
      notes: [
        "Items follow the identity block: Profile, a separator, the language as a labelled radio group, then Sign out last after a separator. Sign out is a default item, never red.",
      ],
      a11y: "Each language is written in its own language, with lang on its item.",
      code: source("language"),
      render: <ExampleWidth id="language"><WithLanguage /></ExampleWidth>,
    },
    {
      id: "align-start",
      title: "At the foot of a side navigation",
      notes: [
        'align="start" lines the menu up with the chip\'s start, for a chip on the left. With no room below, the menu opens above it. Here className="w-full" lets the chip fill the navigation, so the chevron sits at its end.',
      ],
      code: source("align-start"),
      render: <ExampleWidth id="align-start" width="field"><SideNavigationFoot /></ExampleWidth>,
    },
    {
      id: "controlled",
      title: "Controlled",
      notes: ["open and onOpenChange put the menu's state in your hands, here to count how often it opens. Leave them out and the chip manages it."],
      code: source("controlled"),
      render: <ExampleWidth id="controlled"><ControlledMenu /></ExampleWidth>,
    },
    {
      id: "translated",
      title: "Role in Kinyarwanda, English and French",
      notes: [
        "The role and the items come from the translation files; the name stays as stored. A longer role makes the chip wider, up to the room the layout gives it.",
      ],
      a11y: "Set lang on the product, or on the part in another language, as here.",
      code: source("translated"),
      render: <ExampleWidth id="translated"><InThreeLanguages /></ExampleWidth>,
    },

    /* ---- RSSB products ---- */
    {
      id: "employer-portal",
      title: "Employer portal",
      notes: [
        "An administrator of two employers picks the one they act for from a radio group at the top of the menu; the identity block shows the chosen employer.",
      ],
      code: source("employer-portal"),
      render: <ExampleWidth id="employer-portal" width="full"><EmployerPortalHeader /></ExampleWidth>,
    },
    {
      id: "member-portal",
      title: "Member self-service",
      notes: ["A member's chip at the end of the header. Items that go to another page are links (asChild)."],
      code: source("member-portal"),
      render: <ExampleWidth id="member-portal" width="full"><MemberPortalHeader /></ExampleWidth>,
    },
    {
      id: "health-facility",
      title: "Health facility officer",
      notes: ["The officer's facility shows under their role in the menu."],
      code: source("health-facility"),
      render: <ExampleWidth id="health-facility" width="full"><HealthFacilityHeader /></ExampleWidth>,
    },
    {
      id: "claims-officer",
      title: "RSSB claims officer",
      notes: ["In RSSB's own tools the organisation is RSSB."],
      code: source("claims-officer"),
      render: <ExampleWidth id="claims-officer" width="full"><ClaimsOfficerHeader /></ExampleWidth>,
    },
    {
      id: "pensioner",
      title: "Pensioner",
      notes: ["A short menu with the two tasks a pensioner comes back for."],
      code: source("pensioner"),
      render: <ExampleWidth id="pensioner"><PensionerMenu /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="user-chip"
      hero={{
        code: source("hero"),
        render: <ExampleWidth id="hero"><AccountMenu /></ExampleWidth>,
      }}
      usage={{
        path: "/app/employer/account-chip.tsx",
        code: usageCode,
        intro: (
          <>
            The user chip shows who is signed in and opens their account menu. Pass the menu items as its children: they are{" "}
            <Code>DropdownMenuItem</Code>, <Code>DropdownMenuSeparator</Code> and <Code>DropdownMenuRadioGroup</Code> from the Dropdown menu.
          </>
        ),
        guidance: [
          "One chip per product, at the end of the header or at the foot of the side navigation.",
          "Pass name, role and organisation as stored and translated; the chip and the menu's first block show them.",
          "Profile and settings first, Sign out last, after a separator, as a default item.",
          "Keep the menu short: Sign out must show without scrolling.",
          "Give the chip room in the layout and never fix its width; it cuts the name with an ellipsis only when the layout narrows it.",
          "For anyone other than the signed-in person, use Avatar beside the name.",
        ],
      }}
      examples={examples}
    />
  );
}
