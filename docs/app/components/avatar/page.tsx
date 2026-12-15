import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { AddDependant } from "./_examples/add-dependant";
import { ClaimHistory } from "./_examples/claim-reviewer";
import { ContributionsByEmployer } from "./_examples/contributions";
import { ReviewedBy } from "./_examples/decorative";
import { Dependants } from "./_examples/dependants";
import { EmployerList } from "./_examples/employer-list";
import { HealthFacilities } from "./_examples/health-facilities";
import { AvatarHero } from "./_examples/hero";
import { NoName } from "./_examples/icon";
import { Initials } from "./_examples/initials";
import { MembersList } from "./_examples/members-list";
import { NamesAsStored } from "./_examples/names";
import { Employer } from "./_examples/organisation";
import { UnnamedEmployer } from "./_examples/organisation-icon";
import { PensionPaidTo } from "./_examples/pension-bank";
import { PersonColours } from "./_examples/colours";
import { MemberProfileHeader } from "./_examples/profile-header";
import { SizeTiny } from "./_examples/size-2xs";
import { SizeLg } from "./_examples/size-lg";
import { SizeMd } from "./_examples/size-md";
import { SizeSm } from "./_examples/size-sm";
import { SizeXl } from "./_examples/size-xl";
import { SizeXs } from "./_examples/size-xs";
import { IconSizes } from "./_examples/sizes-icon";
import { OrganisationSizes } from "./_examples/sizes-organisation";
import { PersonSizes } from "./_examples/sizes-person";

export const metadata: Metadata = { title: "Avatar" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "avatar", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { Avatar } from "@/components/ui/avatar";

export function EmployeeRow({ employee }: { employee: { name: string; memberNumber: string } }) {
  return (
    <li className="flex items-center gap-12">
      <Avatar size="md" name={employee.name} decorative />
      <span className="flex min-w-0 flex-col">
        <span className="text-caption-bold text-primary">{employee.name}</span>
        <span className="text-caption-regular text-secondary">{employee.memberNumber}</span>
      </span>
    </li>
  );
}`;

export default function AvatarPage() {
  const examples: ComponentExample[] = [
    /* ---- Content ---- */
    {
      id: "initials",
      title: "Letter",
      notes: [
        "With a name, the avatar shows the first letter of the name, as it is stored, in white on the person's colour: Uwase Mutoni is U.",
      ],
      a11y: 'The avatar is an image named by the name: role="img" with aria-label="Uwase Mutoni". The letters themselves are hidden from screen readers.',
      code: source("initials"),
      render: <ExampleWidth id="initials"><Initials /></ExampleWidth>,
    },
    {
      id: "colours",
      title: "A colour per person",
      notes: [
        "Each name falls on one of eight colours, picked from the name itself: the same person has the same colour on every screen and every visit, so people are easy to tell apart down a list. You never choose the colour.",
        "The colour says nothing about the person: a status is always a Badge with words.",
      ],
      a11y: "The letter is decoration: the name beside it is what is read, and the colour carries no meaning.",
      code: source("colours"),
      render: <ExampleWidth id="colours"><PersonColours /></ExampleWidth>,
    },
    {
      id: "icon",
      title: "Icon",
      notes: ["Without a name, the avatar shows the user icon. Use it where the person is not known yet, never as a stand-in for a name you have."],
      a11y: "With no name there is nothing to announce, so the avatar is hidden from screen readers. Say who it is in the text beside it.",
      code: source("icon"),
      render: <ExampleWidth id="icon"><NoName /></ExampleWidth>,
    },
    {
      id: "organisation",
      title: "Organisation",
      notes: [
        'kind="organisation" draws a rounded square instead of a circle, for an employer, a health facility or a bank. The shape tells a company from a person at a glance in a mixed list.',
      ],
      code: source("organisation"),
      render: <ExampleWidth id="organisation"><Employer /></ExampleWidth>,
    },
    {
      id: "organisation-icon",
      title: "Organisation without a name",
      notes: ["An organisation with no name shows the building icon."],
      code: source("organisation-icon"),
      render: <ExampleWidth id="organisation-icon"><UnnamedEmployer /></ExampleWidth>,
    },
    {
      id: "names",
      title: "Names as stored",
      notes: [
        "The letter is the first letter of the name as it is stored, often the family name: Niyonshuti Kagaba Etienne is N.",
        "Letters are upper-cased for the language in lang, so accented letters keep their accent: Élise Ndayisaba is É.",
      ],
      code: source("names"),
      render: <ExampleWidth id="names"><NamesAsStored /></ExampleWidth>,
    },
    {
      id: "decorative",
      title: "Beside a printed name",
      notes: ["When the name is printed next to the avatar, which is most of the time, set decorative: the name is read once, from the text."],
      a11y: 'decorative adds aria-hidden="true" to the avatar.',
      code: source("decorative"),
      render: <ExampleWidth id="decorative"><ReviewedBy /></ExampleWidth>,
    },

    /* ---- Sizes ---- */
    {
      id: "size-2xs",
      title: "Size 2xs",
      notes: ["16. Too small for letters: it always shows the icon. Only beside a single line of caption text in dense tables."],
      code: source("size-2xs"),
      render: <ExampleWidth id="size-2xs"><SizeTiny /></ExampleWidth>,
    },
    {
      id: "size-xs",
      title: "Size xs",
      notes: ["24, a 12 letter. Beside one line of text: table cells, activity history, a reviewer's name."],
      code: source("size-xs"),
      render: <ExampleWidth id="size-xs"><SizeXs /></ExampleWidth>,
    },
    {
      id: "size-sm",
      title: "Size sm",
      notes: ["32, a 16 letter. Compact lists with a name and one line under it."],
      code: source("size-sm"),
      render: <ExampleWidth id="size-sm"><SizeSm /></ExampleWidth>,
    },
    {
      id: "size-md",
      title: "Size md",
      notes: ["40, the default, a 20 letter. List rows with a name and a second line, and the User chip."],
      code: source("size-md"),
      render: <ExampleWidth id="size-md"><SizeMd /></ExampleWidth>,
    },
    {
      id: "size-lg",
      title: "Size lg",
      notes: ["48. A person or an organisation that a section is about: dependants, the bank a pension is paid to."],
      code: source("size-lg"),
      render: <ExampleWidth id="size-lg"><SizeLg /></ExampleWidth>,
    },
    {
      id: "size-xl",
      title: "Size xl",
      notes: ["64, a 32 letter. The header of a member or employer profile."],
      code: source("size-xl"),
      render: <ExampleWidth id="size-xl"><SizeXl /></ExampleWidth>,
    },
    {
      id: "sizes-person",
      title: "Every size, person",
      notes: ["16, 24, 32, 40, 48 and 64. Use one size per list."],
      code: source("sizes-person"),
      render: <ExampleWidth id="sizes-person"><PersonSizes /></ExampleWidth>,
    },
    {
      id: "sizes-organisation",
      title: "Every size, organisation",
      notes: ["The corner is radius-sm at 16 and 24 and radius-md from 32."],
      code: source("sizes-organisation"),
      render: <ExampleWidth id="sizes-organisation"><OrganisationSizes /></ExampleWidth>,
    },
    {
      id: "sizes-icon",
      title: "Every size, icon",
      notes: ["The icon is 16 up to 32, 20 at 40 and 24 at 48 and 64."],
      code: source("sizes-icon"),
      render: <ExampleWidth id="sizes-icon"><IconSizes /></ExampleWidth>,
    },

    /* ---- RSSB screens ---- */
    {
      id: "members-list",
      title: "Members list",
      notes: ["md avatars in rows of a name and a member number. The name is printed, so every avatar is decorative."],
      code: source("members-list"),
      render: <ExampleWidth id="members-list" width="form"><MembersList /></ExampleWidth>,
    },
    {
      id: "employer-list",
      title: "Employers",
      notes: ["Employers are organisations: rounded squares, with their TIN under the name."],
      code: source("employer-list"),
      render: <ExampleWidth id="employer-list" width="form"><EmployerList /></ExampleWidth>,
    },
    {
      id: "contributions",
      title: "Contributions by employer",
      notes: ["An xs avatar before the employer's name in a table cell. Amounts stay in their own column, right-aligned."],
      code: source("contributions"),
      render: <ExampleWidth id="contributions" width="wide"><ContributionsByEmployer /></ExampleWidth>,
    },
    {
      id: "dependants",
      title: "Dependants on a member profile",
      notes: ["lg avatars beside each dependant's name and relationship."],
      code: source("dependants"),
      render: <ExampleWidth id="dependants"><Dependants /></ExampleWidth>,
    },
    {
      id: "profile-header",
      title: "Member profile header",
      notes: ["The xl avatar opens a member's profile, beside the name as the heading."],
      code: source("profile-header"),
      render: <ExampleWidth id="profile-header" width="form"><MemberProfileHeader /></ExampleWidth>,
    },
    {
      id: "claim-history",
      title: "Claim history",
      notes: ["xs avatars mark who did each step: the member, the claims officer, the health facility."],
      code: source("claim-reviewer"),
      render: <ExampleWidth id="claim-history" width="form"><ClaimHistory /></ExampleWidth>,
    },
    {
      id: "health-facilities",
      title: "Health facilities",
      notes: ["sm organisation avatars in a short list with the district under each name."],
      code: source("health-facilities"),
      render: <ExampleWidth id="health-facilities"><HealthFacilities /></ExampleWidth>,
    },
    {
      id: "pension-bank",
      title: "Pension paid to",
      notes: ["An lg organisation avatar for the bank that receives a pension."],
      code: source("pension-bank"),
      render: <ExampleWidth id="pension-bank"><PensionPaidTo /></ExampleWidth>,
    },
    {
      id: "add-dependant",
      title: "Letter while a name is typed",
      notes: ["Type a name: the avatar shows the user icon until there is a name, then its first letter. It sits at md, the height of the md field beside it."],
      code: source("add-dependant"),
      render: <ExampleWidth id="add-dependant" width="form"><AddDependant /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="avatar"
      hero={{
        code: source("hero"),
        render: <ExampleWidth id="hero"><AvatarHero /></ExampleWidth>,
      }}
      usage={{
        path: "/app/employer/employees/employee-row.tsx",
        code: usageCode,
        intro: (
          <>
            An avatar marks a person or an organisation beside its name. RSSB avatars show one letter in the Cloister Black monogram face, or an icon when there is no name; pass{" "}
            <Code>src</Code> only where a photo is approved.
          </>
        ),
        guidance: [
          "Give the full name as stored; the avatar takes its first letter.",
          'Use kind="organisation" for employers, health facilities and banks.',
          "Set decorative whenever the name is printed beside the avatar.",
          "One size per list: xs beside one line of text, md beside two, lg for the subject of a section, xl in a profile header.",
          "An avatar is not a control: to open a profile, make the name a link. For the signed-in person's menu, use the User chip.",
          "The colour comes from the name: never choose one. No status dot: a status is a Badge with words.",
        ],
      }}
      examples={examples}
    />
  );
}
