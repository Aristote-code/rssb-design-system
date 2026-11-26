# Button

> Starts an action, such as submitting a form, saving changes or opening a dialog.

```tsx
import { Button } from "@/components/ui/button";

export function ButtonDemo() {
  return <Button>Submit claim</Button>;
}
```

## Installation

1. Install the dependency:

   - npm: `npm install @radix-ui/react-slot`
   - pnpm: `pnpm add @radix-ui/react-slot`
   - yarn: `yarn add @radix-ui/react-slot`

2. Load the RSSB tokens (`tokens.css`) and add the `cn` helper:

   File `/lib/cn.ts`:

   ```tsx
   export function cn(...parts: Array<string | false | null | undefined>) {
     return parts.filter(Boolean).join(" ");
   }
   ```

3. Create a `button.tsx` file and paste the following code into it:

   File `/components/ui/button.tsx`:

   ```tsx
   "use client";

   /**
    * RSSB Button.
    *
    * Needs: the RSSB tokens (tokens.css, every --rssb-* variable), Tailwind CSS 3.4+
    * and @radix-ui/react-slot. Every colour, size and space comes from a token.
    *
    * Colours: each variant sets --btn-* variables from the semantic colour tokens
    * (table below); the classes read them for each state. Override a variable
    * through `style` to restyle one button without touching the classes.
    */
   import * as React from "react";
   import { Slot, Slottable } from "@radix-ui/react-slot";
   import { cn } from "@/lib/cn";

   export type ButtonVariant = "primary" | "secondary" | "tertiary" | "outline" | "ghost" | "destructive";
   export type ButtonSize = "sm" | "md" | "lg";

   /** Semantic colour token per state. null = transparent. */
   type VariantColours = {
     bg: string | null;
     bgHover: string | null;
     bgPressed: string | null;
     bgDisabled: string | null;
     fg: string;
     fgHover: string;
     fgPressed: string;
     fgDisabled: string;
     border: string | null;
     borderDisabled: string | null;
   };

   const colours: Record<ButtonVariant, VariantColours> = {
     primary: {
       bg: "bg-primary",
       bgHover: "bg-primary-hover",
       bgPressed: "bg-primary-pressed",
       bgDisabled: "bg-primary-disabled",
       fg: "text-on-primary",
       fgHover: "text-on-primary",
       fgPressed: "text-on-primary",
       fgDisabled: "text-on-primary-disabled",
       border: null,
       borderDisabled: null,
     },
     secondary: {
       bg: "bg-secondary",
       bgHover: "bg-secondary-hover",
       bgPressed: "bg-primary-subtle",
       bgDisabled: "bg-secondary-disabled",
       fg: "text-on-secondary",
       fgHover: "text-on-secondary-hover",
       fgPressed: "text-on-secondary-hover",
       fgDisabled: "text-link-disabled",
       border: null,
       borderDisabled: null,
     },
     tertiary: {
       bg: null,
       bgHover: "bg-primary-subtle",
       bgPressed: "bg-primary-subtle-pressed",
       bgDisabled: null,
       fg: "text-on-secondary",
       fgHover: "text-on-secondary-hover",
       fgPressed: "text-on-secondary-hover",
       fgDisabled: "text-link-disabled",
       border: null,
       borderDisabled: null,
     },
     outline: {
       bg: "bg-surface",
       bgHover: "bg-muted",
       bgPressed: "bg-muted-hover",
       bgDisabled: "bg-surface",
       fg: "text-primary",
       fgHover: "text-primary",
       fgPressed: "text-primary",
       fgDisabled: "text-neutral-disabled",
       border: "border-strong",
       borderDisabled: "border-strong-disabled",
     },
     ghost: {
       bg: null,
       bgHover: null,
       bgPressed: "bg-muted",
       bgDisabled: null,
       fg: "text-primary",
       fgHover: "text-link",
       fgPressed: "text-link",
       fgDisabled: "text-neutral-disabled",
       border: null,
       borderDisabled: null,
     },
     destructive: {
       bg: null,
       bgHover: "bg-error-subtle",
       bgPressed: "bg-error-subtle-pressed",
       bgDisabled: null,
       fg: "text-error",
       fgHover: "text-error",
       fgPressed: "text-error-pressed",
       fgDisabled: "text-error-disabled",
       border: "border-error",
       borderDisabled: "border-error-disabled",
     },
   };

   const token = (name: string | null) => (name ? `var(--rssb-${name})` : "transparent");

   /* While loading, hover and pressed keep the default colours: the button ignores presses. */
   function colourVars(variant: ButtonVariant, loading: boolean) {
     const c = colours[variant];
     return {
       "--btn-bg": token(c.bg),
       "--btn-bg-hover": token(loading ? c.bg : c.bgHover),
       "--btn-bg-pressed": token(loading ? c.bg : c.bgPressed),
       "--btn-bg-disabled": token(c.bgDisabled),
       "--btn-fg": token(c.fg),
       "--btn-fg-hover": token(loading ? c.fg : c.fgHover),
       "--btn-fg-pressed": token(loading ? c.fg : c.fgPressed),
       "--btn-fg-disabled": token(c.fgDisabled),
       "--btn-border": token(c.border),
       "--btn-border-disabled": token(c.borderDisabled),
     } as React.CSSProperties;
   }

   const base = [
     "relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap align-middle no-underline",
     "rounded-[var(--rssb-button-radius)] font-[family-name:var(--rssb-font-sans)]",
     // Every variant has a border (transparent when it has no stroke), so labels line up.
     "border-[length:var(--rssb-border-width)] border-solid border-[color:var(--btn-border)]",
     "bg-[color:var(--btn-bg)] text-[color:var(--btn-fg)]",
     "hover:bg-[color:var(--btn-bg-hover)] hover:text-[color:var(--btn-fg-hover)]",
     "active:bg-[color:var(--btn-bg-pressed)] active:text-[color:var(--btn-fg-pressed)]",
     "focus-visible:outline focus-visible:outline-[length:var(--rssb-focus-ring-width)] focus-visible:outline-offset-[var(--rssb-focus-ring-offset)] focus-visible:outline-[color:var(--rssb-border-focus)]",
     // Disabled: a faded version of the variant; no hover or pressed change (these rules come last).
     "disabled:cursor-not-allowed disabled:border-[color:var(--btn-border-disabled)] disabled:bg-[color:var(--btn-bg-disabled)] disabled:text-[color:var(--btn-fg-disabled)]",
     "transition-[background-color,color,border-color] duration-[var(--rssb-duration-fast)] ease-[var(--rssb-ease-standard)] motion-reduce:transition-none",
     "data-[loading]:cursor-progress",
   ].join(" ");

   /* Height, padding, gap, label and icon size per size. Padding x is the token
      minus the border, so the label sits at the token's distance from the edge. */
   const sizes: Record<ButtonSize, string> = {
     sm: "h-[var(--rssb-button-sm-height)] py-[var(--rssb-button-sm-padding-y)] gap-[var(--rssb-button-sm-gap)] text-[length:var(--rssb-type-button-sm-label-size)] leading-[var(--rssb-type-button-sm-label-line-height)] font-[number:var(--rssb-type-button-sm-label-weight)] [&_svg]:size-[var(--rssb-button-sm-icon)] [&_svg]:shrink-0",
     md: "h-[var(--rssb-button-md-height)] py-[var(--rssb-button-md-padding-y)] gap-[var(--rssb-button-md-gap)] text-[length:var(--rssb-type-button-md-label-size)] leading-[var(--rssb-type-button-md-label-line-height)] font-[number:var(--rssb-type-button-md-label-weight)] [&_svg]:size-[var(--rssb-button-md-icon)] [&_svg]:shrink-0",
     lg: "h-[var(--rssb-button-lg-height)] py-[var(--rssb-button-lg-padding-y)] gap-[var(--rssb-button-lg-gap)] text-[length:var(--rssb-type-button-lg-label-size)] leading-[var(--rssb-type-button-lg-label-line-height)] font-[number:var(--rssb-type-button-lg-label-weight)] [&_svg]:size-[var(--rssb-button-lg-icon)] [&_svg]:shrink-0",
   };
   const paddingX: Record<ButtonSize, string> = {
     sm: "px-[calc(var(--rssb-button-sm-padding-x)_-_var(--rssb-border-width))]",
     md: "px-[calc(var(--rssb-button-md-padding-x)_-_var(--rssb-border-width))]",
     lg: "px-[calc(var(--rssb-button-lg-padding-x)_-_var(--rssb-border-width))]",
   };
   /* Icon-only buttons are square: width equals height, no side padding. */
   const square: Record<ButtonSize, string> = {
     sm: "w-[var(--rssb-button-sm-height)] px-0",
     md: "w-[var(--rssb-button-md-height)] px-0",
     lg: "w-[var(--rssb-button-lg-height)] px-0",
   };

   function Spinner() {
     return (
       <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false" className="motion-safe:animate-spin">
         <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
         <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
       </svg>
     );
   }

   export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
     /** Visual emphasis. Default "primary". */
     variant?: ButtonVariant;
     /** sm 36, md 40 (default), lg 48. */
     size?: ButtonSize;
     /** Icon before the label. Decorative: hidden from screen readers. */
     leadingIcon?: React.ReactNode;
     /** Icon after the label. Decorative: hidden from screen readers. */
     trailingIcon?: React.ReactNode;
     /** Square button holding one icon as its child. Needs aria-label. */
     iconOnly?: boolean;
     /** Shows a spinner before the label (in place of leadingIcon), keeps focus, ignores clicks. */
     loading?: boolean;
     /** Renders the single child (for example a link) with the button's styles. No loading state. */
     asChild?: boolean;
   };

   export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
     {
       variant = "primary",
       size = "md",
       leadingIcon,
       trailingIcon,
       iconOnly = false,
       loading = false,
       asChild = false,
       type = "button",
       className,
       style,
       onClick,
       children,
       ...props
     },
     ref,
   ) {
     const labelled = Boolean(props["aria-label"] || props["aria-labelledby"]);
     React.useEffect(() => {
       if (process.env.NODE_ENV === "production") return;
       if (iconOnly && !labelled) console.warn("Button: an iconOnly button needs an aria-label (or aria-labelledby) that says what it does.");
       if (asChild && loading) console.warn("Button: loading is not supported with asChild; render a <Button> instead.");
     }, [iconOnly, labelled, asChild, loading]);

     const classes = cn(base, sizes[size], iconOnly ? square[size] : paddingX[size], className);
     const vars = { ...colourVars(variant, loading && !asChild), ...style };
     const lead = leadingIcon ? <span aria-hidden="true" className="inline-flex">{leadingIcon}</span> : null;
     const trail = trailingIcon ? <span aria-hidden="true" className="inline-flex">{trailingIcon}</span> : null;
     const spinner = (
       <span aria-hidden="true" className="inline-flex">
         <Spinner />
       </span>
     );

     if (asChild) {
       return (
         <Slot ref={ref} {...props} className={classes} style={vars} onClick={onClick}>
           {lead}
           <Slottable>{children}</Slottable>
           {trail}
         </Slot>
       );
     }

     return (
       <button
         ref={ref}
         type={type}
         {...props}
         className={classes}
         style={vars}
         aria-busy={loading || undefined}
         aria-disabled={loading || props["aria-disabled"]}
         data-loading={loading ? "" : undefined}
         onClick={(event) => {
           if (loading) {
             event.preventDefault();
             return;
           }
           onClick?.(event);
         }}
       >
         {/* Loading: the spinner leads the label, in place of the leading icon (same box, so the
             width holds). An icon-only button swaps its icon for the spinner. */}
         {loading ? spinner : lead}
         {loading && iconOnly ? null : children}
         {trail}
       </button>
     );
   });
   ```

4. Check the import paths match your project setup.

## Usage

Import the button and give it a label that says what will happen.

File `/app/claims/claim-actions.tsx`:

```tsx
import { Button } from "@/components/ui/button";

export function ClaimActions() {
  return (
    <div className="flex gap-[var(--rssb-space-8)]">
      <Button variant="outline">Save draft</Button>
      <Button type="submit">Submit claim</Button>
    </div>
  );
}
```

### Writing labels

- Start with a verb and name the thing: Submit claim, Add dependant, Download statement.
- Use sentence case: capital first letter only, no full stop.
- Keep it to one to three words. Avoid OK, Yes and Click here: they do not say what happens.
- Use the same verb as the page or dialog title, so people know they are finishing that task.

## Examples

### Primary (default)

For the one action that moves the person forward, such as Submit claim or Continue. Use one primary button per view: if two actions compete, make the less important one secondary or outline.

```tsx
<Button>Submit claim</Button>
```

### Secondary

For a useful second action next to the primary one, such as Save draft. It has a fill, so it still reads as a button without competing with primary.

```tsx
<Button variant="secondary">Save draft</Button>
```

### Tertiary

The third level of emphasis: an indigo label with no fill, tinted on hover. For a lighter brand action that adds to the task, such as Add another dependant or Show more.

Tertiary or ghost? Use tertiary when the action moves the task on and should still read as part of the RSSB flow. Use ghost for neutral, repeated actions in tables, cards and toolbars, where an indigo label on every row would be too loud.

```tsx
<Button variant="tertiary" leadingIcon={<PlusIcon />}>Add another dependant</Button>
```

### Outline

For neutral actions such as Back or Cancel, and for actions of equal weight in a group. The border marks the edge on any surface.

```tsx
<Button variant="outline">Back</Button>
<Button>Continue</Button>
```

### Ghost

The quietest button: a neutral label with no fill or edge until pressed. For actions that repeat in tables, cards and toolbars, such as Edit or View details. Place it where the layout shows it belongs to the content.

```tsx
<Button variant="ghost">Edit</Button>
<Button variant="ghost">View details</Button>
```

### Destructive

For actions that delete data or cannot easily be undone, such as Remove dependant or Cancel payment.

Ask for confirmation first: open a dialog that names what will be lost, and repeat the verb on the confirm button (Remove, not OK). Put the safe choice beside it.

```tsx
<Button variant="outline">Keep dependant</Button>
<Button variant="destructive">Remove dependant</Button>
```

### Sizes

Three sizes, the same for every variant. `md` (40) is the default for forms and pages. Use `sm` (36) in dense tables and toolbars, and `lg` (48) for a single main action on a mobile screen.

```tsx
<Button variant="primary" size="sm">Save</Button>
<Button variant="primary" size="md">Save</Button>
<Button variant="primary" size="lg">Save</Button>

<Button variant="secondary" size="sm">Save</Button>
<Button variant="secondary" size="md">Save</Button>
<Button variant="secondary" size="lg">Save</Button>

<Button variant="tertiary" size="sm">Save</Button>
<Button variant="tertiary" size="md">Save</Button>
<Button variant="tertiary" size="lg">Save</Button>

<Button variant="outline" size="sm">Save</Button>
<Button variant="outline" size="md">Save</Button>
<Button variant="outline" size="lg">Save</Button>

<Button variant="ghost" size="sm">Save</Button>
<Button variant="ghost" size="md">Save</Button>
<Button variant="ghost" size="lg">Save</Button>

<Button variant="destructive" size="sm">Save</Button>
<Button variant="destructive" size="md">Save</Button>
<Button variant="destructive" size="lg">Save</Button>
```

Button variants by size, drawn in the preview: rows (variant) primary, secondary, tertiary, outline, ghost, destructive; columns sm, md, lg.

The button reads these values from the `--rssb-button-{size}-*` tokens and the `button-{size}-label` type styles (weight 700). Each chip shows the value in px; where it is a step of the spacing or radius scale, the chip names that step first.

Button size specification:

| Property | sm | md (default) | lg |
| --- | --- | --- | --- |
| Height | `36` | `space-40 · 40` | `space-48 · 48` |
| Padding y | `space-0 · 0` | `space-0 · 0` | `space-0 · 0` |
| Padding x | `space-16 · 16` | `space-16 · 16` | `space-16 · 16` |
| Gap | `space-8 · 8` | `space-8 · 8` | `space-8 · 8` |
| Radius | `radius-md · 8` | `radius-md · 8` | `radius-md · 8` |
| Text | `14/20` | `14/20` | `16/24` |
| Icon | `space-16 · 16` | `20` | `20` |

The medium button with a leading icon, drawn at four times its size. The 1px border sits inside the padding, as in Figma, so the label is 16 from the edge on every variant.

md button drawn at 4 times size. Height space-40, 40 px. Padding x space-16, 16 px. Icon 20 px. Gap space-8, 8 px. Text 14/20. Radius radius-md, 8 px.

md at 4×. Hatched areas are spacing; each chip names its token.

### Leading icon

An icon before the label can make a common action quicker to find, such as Add. The icon repeats the label; it never replaces it.

> **Accessibility:** The button hides slot icons from screen readers, so the label is read once. Do not put text in an icon.

```tsx
import { PlusIcon } from "@/components/icons";

<Button leadingIcon={<PlusIcon />}>Add dependant</Button>
```

### Trailing icon

An arrow after the label shows the action moves to the next step. Keep trailing icons for forward movement.

```tsx
import { ArrowRightIcon } from "@/components/icons";

<Button trailingIcon={<ArrowRightIcon />}>Continue</Button>
```

### Icon only

For toolbars and compact rows where the icon is widely understood, such as search or close. The button is square: its width equals its height at every size.

> **Accessibility:** An icon-only button must have an `aria-label` that says what it does, such as "Search members". Without it, a screen reader announces only "button", and the component logs a warning in development.

```tsx
import { SearchIcon } from "@/components/icons";

<Button iconOnly variant="outline" size="sm" aria-label="Search members"><SearchIcon /></Button>
<Button iconOnly variant="outline" aria-label="Search members"><SearchIcon /></Button>
<Button iconOnly variant="outline" size="lg" aria-label="Search members"><SearchIcon /></Button>
```

### As a link

When an action takes someone to another page, render a link with `asChild`. It looks like a button but keeps link behaviour: it opens in a new tab on request and screen readers announce it as a link.

```tsx
import Link from "next/link";

<Button asChild variant="outline" trailingIcon={<ArrowRightIcon />}>
  <Link href="/claims">View claims</Link>
</Button>
```

### Loading

Set loading after a press while the action runs (press the button to try it). A spinner appears before the label and further presses are ignored, so a payment or claim is not sent twice. When the action finishes, show the result: a message, the next page, or the saved state.

If the button has a leading icon, the spinner takes its place and the width stays the same. Without one, the button grows by the spinner and the gap; give buttons that load a leading icon where a steady width matters.

> **Accessibility:** The button stays focusable and sets aria-busy, so keyboard users do not lose their place. Announce the result in the page (for example in a status message); the spinner itself is not read out.

```tsx
const [saving, setSaving] = React.useState(false);

async function save() {
  setSaving(true);
  await saveChanges();
  setSaving(false);
}

<Button loading={saving} onClick={save} leadingIcon={<CheckIcon />}>
  Save changes
</Button>
<p role="status">{saving ? "Saving…" : ""}</p>
```

### Disabled

A disabled button shows a faded version of its variant, does not react to hover or press, and shows a not-allowed pointer. It cannot be focused, so it cannot explain itself.

Prefer an enabled button that shows what is missing when pressed. Disable only when the action is truly unavailable, and say why next to it.

> **Accessibility:** Link the reason to the button with aria-describedby, as in the code.

```tsx
<Button disabled aria-describedby="payment-closed">Pay contribution</Button>
<p id="payment-closed">Payments open on 1 December.</p>
```

### States

Every variant in every state. Hover, focus-visible and pressed are drawn statically here; in use they follow the pointer and keyboard. Focus-visible shows only for keyboard focus.

> **Accessibility:** The focus ring is 2px in the border-focus colour with a 2px gap, at least 3:1 against the page in both themes. Never remove it.

```tsx
// Default
<Button>Save</Button>

// Hover, focus-visible and pressed follow the pointer and keyboard; they
// have no prop. The table above draws them statically.

// Disabled: not focusable, ignores clicks.
<Button disabled>Save</Button>

// Loading: spinner before the label (in place of a leading icon),
// stays focusable, ignores clicks.
<Button loading>Save</Button>
```

Button variants by state, drawn in the preview: rows (variant) primary, secondary, tertiary, outline, ghost, destructive; columns Default, Hover, Focus-visible, Pressed, Disabled, Loading.

The colour tokens behind each state. Outline keeps a `border-strong` border and destructive a `border-error` border in every enabled state; disabled, they fade to `border-strong-disabled` and `border-error-disabled`. The other variants have no border. Enabled labels are at least 4.5:1 on their fill; disabled labels at least 3:1, and in dark never more saturated or higher in contrast than the enabled label. Focus-visible keeps the state's colours and adds the ring.

Button colour tokens by variant and state:

| Variant · state | Fill | Label |
| --- | --- | --- |
| primary · default | `bg-primary` | `text-on-primary` |
| primary · hover | `bg-primary-hover` | `text-on-primary` |
| primary · pressed | `bg-primary-pressed` | `text-on-primary` |
| primary · disabled | `bg-primary-disabled` | `text-on-primary-disabled` |
| secondary · default | `bg-secondary` | `text-on-secondary` |
| secondary · hover | `bg-secondary-hover` | `text-on-secondary-hover` |
| secondary · pressed | `bg-primary-subtle` | `text-on-secondary-hover` |
| secondary · disabled | `bg-secondary-disabled` | `text-link-disabled` |
| tertiary · default | `transparent` | `text-on-secondary` |
| tertiary · hover | `bg-primary-subtle` | `text-on-secondary-hover` |
| tertiary · pressed | `bg-primary-subtle-pressed` | `text-on-secondary-hover` |
| tertiary · disabled | `transparent` | `text-link-disabled` |
| outline · default | `bg-surface` | `text-primary` |
| outline · hover | `bg-muted` | `text-primary` |
| outline · pressed | `bg-muted-hover` | `text-primary` |
| outline · disabled | `bg-surface` | `text-neutral-disabled` |
| ghost · default | `transparent` | `text-primary` |
| ghost · hover | `transparent` | `text-link` |
| ghost · pressed | `bg-muted` | `text-link` |
| ghost · disabled | `transparent` | `text-neutral-disabled` |
| destructive · default | `transparent` | `text-error` |
| destructive · hover | `bg-error-subtle` | `text-error` |
| destructive · pressed | `bg-error-subtle-pressed` | `text-error-pressed` |
| destructive · disabled | `transparent` | `text-error-disabled` |

## API reference

### Button

Based on the `<button>` element. Props marked with an asterisk are required.

Button props:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| children (required) | `ReactNode` | None | The label. For an icon-only button, the icon. |
| variant | `"primary"` \| `"secondary"` \| `"tertiary"` \| `"outline"` \| `"ghost"` \| `"destructive"` | `"primary"` | How much the button stands out. See Examples. |
| size | `"sm"` \| `"md"` \| `"lg"` | `"md"` | Height 36, 40 or 48. Also sets the label and icon size. See Sizes. |
| leadingIcon | `ReactNode` | None | Icon before the label. Hidden from screen readers. |
| trailingIcon | `ReactNode` | None | Icon after the label. Hidden from screen readers. |
| iconOnly | `boolean` | `false` | Square button for a single icon. Needs an aria-label; a warning is logged in development without one. |
| loading | `boolean` | `false` | Shows a spinner before the label, in place of the leading icon if there is one. Keeps focus and ignores clicks. Sets aria-busy. |
| disabled | `boolean` | `false` | Blocks the action, removes the button from the tab order and shows a faded version of the variant. |
| asChild | `boolean` | `false` | Renders the single child (such as a link) with the button's look. Loading is not available. |

Inherited from `<button>` (9):

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| type | `"button"` \| `"submit"` \| `"reset"` | `"button"` | The native default is `submit`; this component uses `button` so it never submits a form by accident. |
| onClick | `(event) => void` | None | Runs on click, Enter or Space. Not called while loading. |
| ref | `Ref<HTMLButtonElement>` | None | Forwarded to the button element. |
| form | `string` | None | The id of the form to submit, when the button sits outside it. |
| name | `string` | None | Sent with the form data when this button submits. |
| value | `string` | None | Sent with name when this button submits. |
| aria-label | `string` | None | The accessible name when there is no visible text. Required with iconOnly. |
| aria-describedby | `string` | None | Points at text that explains the action, such as why it is unavailable. |
| style | `CSSProperties` | None | Merged after the variant's colour variables, so `--btn-bg` and the other `--btn-*` variables can be set for one button. |

Also accepts the global HTML attributes (such as `id`, `className` and `data-*`) and every React event handler.

## FAQ

**Q: Which variant should the main action on a form use?**

A: Primary, for the one action that moves the person forward, such as Submit claim. Use secondary, tertiary or outline for the others, such as Save draft or Back. Keep one primary button per view.

**Q: Why does my button not submit the form?**

A: The button defaults to `type="button"` so it never submits by accident. Set `type="submit"` on the button that submits.

**Q: Should I disable Submit until the form is valid?**

A: Usually not. A disabled button gives no reason and cannot be focused. Keep it enabled, and on submit show what needs fixing next to each field.

**Q: When do I use loading instead of disabled?**

A: Use `loading` after a press, while the action runs: the button keeps focus, shows a spinner and ignores more presses so a payment or claim is not sent twice. Use `disabled` only when the action cannot be taken and the reason is shown nearby.

**Q: Can a button take someone to another page?**

A: Use a link for navigation. If it must look like a button, use `asChild` with the link inside, so it still behaves as a link for keyboards and screen readers.

**Q: Do button labels need translating?**

A: Yes. Labels and aria-labels come from the translation files for Kinyarwanda, English and French. Leave room for longer text: do not fix the button width.
