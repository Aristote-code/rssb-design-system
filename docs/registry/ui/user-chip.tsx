"use client";

/**
 * RSSB User chip: the signed-in person in a small control (avatar, name, role, chevron) that opens their
 * account menu. It is the trigger of an RSSB Dropdown menu (the WAI-ARIA APG Menu Button pattern);
 * the menu starts with the person's avatar, full name, role and organisation, then your items.
 *
 *   <UserChip name="Uwase Mutoni" role="Employer administrator" organisation="Umucyo Builders Ltd">
 *     <DropdownMenuItem leadingIcon="profile-circle" asChild><a href="/profile">Profile</a></DropdownMenuItem>
 *     <DropdownMenuSeparator />
 *     <DropdownMenuItem leadingIcon="logout" onSelect={signOut}>Sign out</DropdownMenuItem>
 *   </UserChip>
 *
 * One size, 48 tall (control-lg-height): space-8 around a 32 Avatar (concentric with the round end), space-16 at the end; name in
 * caption-bold text-primary over the role in caption-regular text-secondary, both cut with an
 * ellipsis when the layout narrows the chip (the menu shows them whole); a 16 chevron-down in
 * icon-default. Drawn as the Outline Button: bg-surface, a border-soft edge, shadow-control,
 * radius-md; bg-muted on hover and while the menu is open, so the bg-avatar circle keeps its edge. Below
 * breakpoint-sm (640) the chip shows the avatar and the chevron; the name stays its accessible name.
 *
 * Keyboard (APG Menu Button, from the Dropdown menu): Enter, Space or ArrowDown open the menu on the
 * first item, ArrowUp on the last; Escape closes it and returns focus to the chip; Tab closes it
 * and moves on.
 *
 * Needs: dropdown-menu.tsx (and so @radix-ui/react-dropdown-menu, @radix-ui/react-slot), avatar.tsx,
 * the RSSB Icon (icon.tsx + icon-data.ts), the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "./avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu";
import { Icon } from "./icon";

/** The chip has one look. */
type UserChipVariant = "default";

/**
 * Colour classes per state, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name. The Outline Button's look: bg-surface, a border-soft edge (the
 * name and the chevron identify the control, so the soft edge only has to stay visible) and the
 * shadow-control lift. Hover is CSS :hover; pressed is the open menu (data-state="open", set by the
 * Dropdown menu), which keeps the hover fill, bg-muted, while the menu shows.
 */
const colours: Record<
  UserChipVariant,
  { bg: string; fg: string; border: string; bgHover: string; fgHover: string; bgPressed: string; fgPressed: string; shadow: string }
> = {
  default: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-soft",
    bgHover: "hover:bg-muted",
    fgHover: "hover:text-primary",
    bgPressed: "data-[state=open]:bg-muted",
    fgPressed: "data-[state=open]:text-primary",
    shadow: "shadow-control",
  },
};

/* 48 tall (control-lg-height) with a border-width edge: a 32 avatar is centred, space-8 from the outer
   edge on every side, so it is concentric with the pill's round end (Untitled insets 7-9) (the padding
   takes the edge off: space-8 minus border-width at the start,
   space-16 minus border-width at the end, so the chevron clears the round end); space-8 between
   avatar, text and chevron. Fully round (radius-full, a pill), with the Outline Button's fill, edge
   and shadow; the avatar sits concentric in the round start. max-w-full + min-w-0 let a narrow layout
   squeeze the text, which then ends in an ellipsis; the avatar and the chevron never shrink. */
const base = [
  "group/chip inline-flex max-w-full min-w-0 cursor-pointer items-center gap-8 rounded-full border text-left font-sans",
  "h-control-lg-height py-0 pl-[calc(var(--rssb-space-8)_-_var(--rssb-border-width))] pr-[calc(var(--rssb-space-16)_-_var(--rssb-border-width))]",
  "transition-colors duration-fast ease-standard motion-reduce:transition-none",
  "focus-visible:focus-ring outline-none",
].join(" ");

export type UserChipProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type" | "name" | "role"> & {
  /** The person's full name as stored ("Uwase Mutoni"). The chip's accessible name; cut with an ellipsis in a narrow chip, whole in the menu. */
  name: string;
  /** Their role in this product, sentence case ("Employer administrator", "Member", "Claims officer"). Second line of the chip and of the menu's first block. */
  role?: string;
  /** The organisation they act for ("Umucyo Builders Ltd"). Shown only in the menu's first block, under the role. */
  organisation?: string;
  /** Photo URL, passed to the Avatar. Without it (or until it loads) the avatar shows the initials. */
  src?: string;
  /** The menu items after the identity block: DropdownMenuItem, DropdownMenuSeparator, DropdownMenuRadioGroup ... Sign out last, after a separator. */
  children: React.ReactNode;
  /** "end" (default): the menu lines up with the chip's end, for a chip at the right of a header. "start" for a chip at the left (a side navigation). */
  align?: "start" | "end";
  /** Controlled open state of the menu. Leave out to let the menu manage it. */
  open?: boolean;
  /** Open the menu on first render (uncontrolled). */
  defaultOpen?: boolean;
  /** Called with true when the menu opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
};

type ChipButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "name" | "role"> & { name: string; role?: string; organisation?: string; src?: string };

/* The chip itself. DropdownMenuTrigger puts aria-haspopup, aria-expanded, aria-controls, data-state
   and its handlers on it (through ...props). The name labels the button; the role and the
   organisation describe it. */
const ChipButton = React.forwardRef<HTMLButtonElement, ChipButtonProps>(function ChipButton({ name, role, organisation, src, className, ...props }, ref) {
  const id = React.useId();
  const nameId = `${id}-name`;
  const roleId = `${id}-role`;
  const orgId = `${id}-organisation`;
  const described = [role ? roleId : null, organisation ? orgId : null].filter(Boolean).join(" ") || undefined;
  const c = colours.default;
  return (
    <button
      ref={ref}
      type="button"
      data-rssb="user-chip"
      aria-labelledby={nameId}
      aria-describedby={described}
      {...props}
      className={cn(base, c.bg, c.fg, c.border, c.shadow, c.bgHover, c.fgHover, c.bgPressed, c.fgPressed, className)}
    >
      <Avatar size="sm" name={name} src={src} decorative />
      {/* Below breakpoint-sm the text is visually hidden: the chip shows the avatar and the chevron. */}
      <span data-part="text" className="sr-only flex-col sm:not-sr-only sm:flex sm:min-w-0 sm:flex-1">
        <span id={nameId} data-part="name" className="truncate text-caption-bold text-primary">
          {name}
        </span>
        {role ? (
          <span id={roleId} data-part="role" className="truncate text-caption-regular text-secondary">
            {role}
          </span>
        ) : null}
      </span>
      {organisation ? (
        <span id={orgId} hidden>
          {organisation}
        </span>
      ) : null}
      <span aria-hidden="true" data-part="chevron" className="flex shrink-0 text-icon-default">
        <Icon name="chevron-down" size={16} />
      </span>
    </button>
  );
});

/* The menu's first block: the identity in full, never cut (labels wrap). space-12 across (as the
   items), space-8 down, Avatar md, space-8 to the text. Not an item: the arrows skip it. */
function Identity({ name, role, organisation, src }: { name: string; role?: string; organisation?: string; src?: string }) {
  return (
    <div data-part="identity" className="flex items-start gap-8 px-12 py-8">
      <Avatar size="md" name={name} src={src} decorative />
      <div className="flex min-w-0 flex-1 flex-col break-words">
        <span data-part="identity-name" className="text-caption-bold text-primary">
          {name}
        </span>
        {role ? (
          <span data-part="identity-role" className="text-caption-regular text-secondary">
            {role}
          </span>
        ) : null}
        {organisation ? (
          <span data-part="identity-organisation" className="text-caption-regular text-secondary">
            {organisation}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/** The signed-in person's chip and their account menu. The children are the menu's items. */
export const UserChip = React.forwardRef<HTMLButtonElement, UserChipProps>(function UserChip(
  { name, role, organisation, src, children, align = "end", open, defaultOpen = false, onOpenChange, ...props },
  ref,
) {
  return (
    <DropdownMenu open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger>
        <ChipButton ref={ref} name={name} role={role} organisation={organisation} src={src} {...props} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align}>
        <Identity name={name} role={role} organisation={organisation} src={src} />
        <DropdownMenuSeparator />
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
});
