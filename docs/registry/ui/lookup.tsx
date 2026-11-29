"use client";
/**
 * RSSB Lookup: find one record by its number, check it, then act on it. A health facility looks up a
 * member by National ID or RSSB number before treating them; an employer looks up a new employee; a
 * claims officer looks up a claim. Lookup is the search row and the result region; LookupResult is
 * the panel that answers it.
 *
 *   Lookup        a <form role="search"> named by the label: the number field (Input with its label, hint and error)
 *                 and the Look up Button on one row from the sm breakpoint, aligned to the field;
 *                 then the result region (children). A polite status line announces the
 *                 result in one line ("Uwase Diane: Eligible"), never the whole panel
 *   LookupResult  one of four statuses:
 *     loading     a SkeletonGroup of the panel, named "Looking up 1199…"
 *     eligible    the panel: Avatar, name (content-bold), number (caption-regular, text-secondary)
 *                 and a success Badge; the details (DescriptionList) you pass; a success Alert with
 *                 the eligibility (what is covered, until when); then the actions (Confirm)
 *     ineligible  the same panel, a warning Badge and a warning Alert saying why and what to do;
 *                 the actions are the way out (Check another member), never Confirm
 *     not-found   an EmptyState sm, no-results: nothing matches the number; the actions are Try
 *                 again and, when it helps, a route to register
 *   Panel: bg-surface, border-default, radius-lg, space-16 / space-24 inside.
 *
 * The field and its Button share the control height (md 40), the Button level with the field box;
 * the panel is a Card's outline.
 *
 * Needs: input.tsx, field.tsx, button.tsx, badge.tsx, avatar.tsx, alert.tsx, empty-state.tsx,
 * skeleton.tsx (and spinner.tsx), icon.tsx and icon-data.ts, the RSSB tokens (tokens.css) and
 * Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Alert } from "./alert";
import { Avatar } from "./avatar";
import { Badge } from "./badge";
import { Button } from "./button";
import { EmptyState } from "./empty-state";
import { IdNumberInput, cleanIdNumber, type IdNumberKind } from "./id-number-input";
import { Input } from "./input";
import { Skeleton, SkeletonGroup } from "./skeleton";

/** loading: the lookup is running. eligible: found and can go ahead. ineligible: found but cannot go ahead (say why). not-found: nothing matches the number. */
export type LookupStatus = "loading" | "eligible" | "ineligible" | "not-found";

/** Every word Lookup and LookupResult print or announce, from the product's translation files. */
export type LookupText = {
  /** The search Button: "Look up". */
  submit: string;
  /** The loading panel's name: "Looking up 1199580023450022". */
  loading: (query: string) => string;
  /** The eligible Badge: "Eligible". */
  eligible: string;
  /** The ineligible Badge: "Not eligible". */
  ineligible: string;
  /** Announced when nothing matches: "No record found for 1199580023450022". */
  notFound: (query: string) => string;
};

/** The English words. Pass a Partial<LookupText> in text to translate. */
export const defaultLookupText: LookupText = {
  submit: "Look up",
  loading: (query) => `Looking up ${query}`,
  eligible: "Eligible",
  ineligible: "Not eligible",
  notFound: (query) => `No record found for ${query}`,
};

/* The result announces one short line through the Lookup's live region (never the whole panel). */
const LookupContext = React.createContext<((line: string) => void) | null>(null);

/**
 * Colour tokens, read by npm run check:contrast and npm run specs: the result panel, its name, its
 * secondary line (the number) and its edge.
 */
const colours = {
  panel: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  meta: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
};

export type LookupProps = Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit" | "children"> & {
  /** The field's label: "National ID or RSSB number". */
  label: React.ReactNode;
  /** A hint under the label: "16 digits for a National ID, 9 characters for an RSSB number". */
  hint?: React.ReactNode;
  /** The field's error: an empty or malformed number. Not for "not found": that is a LookupResult. */
  error?: React.ReactNode;
  /** The field's name in the form data (default "query"). */
  name?: string;
  /** Controlled value. */
  value?: string;
  /** Uncontrolled starting value. */
  defaultValue?: string;
  /** Called on every change of the field. */
  onValueChange?: (value: string) => void;
  /** Called with the trimmed value when the form is submitted (Enter or the Button). */
  onLookup: (query: string) => void;
  /** true while the lookup runs: the Button shows loading and the field stays editable. */
  loading?: boolean;
  /** "numeric" for an ID made of digits only (a National ID); "text" (default) when letters are allowed (an RSSB number). Ignored with idKind. */
  inputMode?: "text" | "numeric";
  /** The number is a National ID, RSSB number or employer number: the field becomes an IdNumberInput (pastes cleaned, printed groups shown, never blocks typing) and onLookup gets the clean number. Check it with checkIdNumber before looking it up. */
  idKind?: IdNumberKind;
  /** Placeholder: an example of the format, never the label: "1 1990 8 0012345 0 12". */
  placeholder?: string;
  /** The words, from the translation files. */
  text?: Partial<LookupText>;
  /** The result: a LookupResult, or nothing before the first lookup. */
  children?: React.ReactNode;
};

/** The search row (field and Look up) and the result region under it. */
export const Lookup = React.forwardRef<HTMLFormElement, LookupProps>(function Lookup(
  { label, hint, error, name = "query", value, defaultValue, onValueChange, onLookup, loading = false, inputMode = "text", idKind, placeholder, text: textProp, className, children, ...props },
  ref,
) {
  const text = { ...defaultLookupText, ...textProp };
  const [inner, setInner] = React.useState(defaultValue ?? "");
  const [line, setLine] = React.useState("");
  const current = value ?? inner;
  return (
    <div data-rssb="lookup" className={cn("flex flex-col gap-24 font-sans", className)}>
      <form
        ref={ref}
        role="search"
        aria-label={typeof label === "string" ? label : undefined}
        {...props}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          onLookup(idKind ? cleanIdNumber(current) : current.trim());
        }}
        className="flex flex-col gap-12 sm:flex-row sm:items-start"
      >
        {idKind ? (
          <IdNumberInput
            required
            kind={idKind}
            className="min-w-0 flex-1"
            label={label}
            hint={hint}
            error={error}
            name={name}
            value={current}
            placeholder={placeholder}
            onValueChange={(_clean, shown) => {
              if (value === undefined) setInner(shown);
              onValueChange?.(shown);
            }}
          />
        ) : (
          <Input
            required
            className="min-w-0 flex-1"
            label={label}
            hint={hint}
            error={error}
            name={name}
            value={current}
            inputMode={inputMode}
            autoComplete="off"
            spellCheck={false}
            placeholder={placeholder}
            onChange={(e) => {
              if (value === undefined) setInner(e.target.value);
              onValueChange?.(e.target.value);
            }}
          />
        )}
        {/* The Button lines up with the field box: under the label's 20 line and its 4 gap (space-24), whatever message shows below. */}
        <div className="flex shrink-0 sm:pt-24">
          <Button type="submit" leadingIcon="search-normal" loading={loading} className="w-full sm:w-auto">
            {text.submit}
          </Button>
        </div>
      </form>
      <LookupContext.Provider value={setLine}>
        <div data-part="result">{children}</div>
      </LookupContext.Provider>
      <p role="status" className="sr-only">
        {children ? line : ""}
      </p>
    </div>
  );
});

export type LookupResultProps = Omit<React.HTMLAttributes<HTMLElement>, "title"> & {
  /** loading, eligible, ineligible or not-found. */
  status: LookupStatus;
  /** What was looked up, shown in the loading and not-found states: "1199580023450022". */
  query?: string;
  /** The record's name: the member's full name as stored ("Uwase Diane"), the employer's name. */
  name?: string;
  /** The record's number under the name: "RSSB number 10467015E". */
  meta?: React.ReactNode;
  /** "person" (default) or "organisation" (an employer) for the Avatar. */
  kind?: "person" | "organisation";
  /** The Badge text in place of Eligible or Not eligible: "Covered", "Suspended". */
  statusLabel?: string;
  /** The eligibility, in the Alert under the details: eligible says what is covered and until when; ineligible says why and what to do. not-found: the EmptyState's title. */
  eligibility?: { title: React.ReactNode; description?: React.ReactNode };
  /** The heading element of the name, by the page outline (default "h2"). */
  titleAs?: "h2" | "h3";
  /** eligible: Confirm (primary) and a way back. ineligible and not-found: the way out (Check another member, Register member). */
  actions?: React.ReactNode;
  /** The details: a DescriptionList (date of birth, scheme, dependants). */
  children?: React.ReactNode;
  /** The words, from the translation files. */
  text?: Partial<LookupText>;
};

/** The answer to a lookup: loading, a found record (eligible or not), or nothing found. */
export const LookupResult = React.forwardRef<HTMLElement, LookupResultProps>(function LookupResult(
  { status, query = "", name, meta, kind = "person", statusLabel, eligibility, titleAs: Title = "h2", actions, text: textProp, className, children, ...props },
  ref,
) {
  const text = { ...defaultLookupText, ...textProp };
  const titleId = React.useId();
  const announce = React.useContext(LookupContext);
  const eligible = status === "eligible";
  const badge = statusLabel ?? (eligible ? text.eligible : text.ineligible);
  const line =
    status === "loading" ? text.loading(query) : status === "not-found" ? (typeof eligibility?.title === "string" ? eligibility.title : text.notFound(query)) : `${name ?? ""}: ${badge}`;
  React.useEffect(() => announce?.(line), [announce, line]);
  const panel = cn("flex flex-col gap-16 rounded-lg border border-solid p-16 sm:p-24", colours.panel.bg, colours.panel.fg, colours.panel.border);

  if (status === "loading") {
    return (
      <section ref={ref} {...props} data-rssb="lookup-result" data-status={status} aria-busy="true" className={cn(panel, className)}>
        <SkeletonGroup label={text.loading(query)} className="flex flex-col gap-16">
          <div className="flex items-center gap-12">
            <Skeleton shape="circle" className="size-avatar-48" />
            <div className="flex flex-1 flex-col gap-4">
              <Skeleton textStyle="content-regular" className="w-1/3" />
              <Skeleton textStyle="caption-regular" className="w-1/4" />
            </div>
          </div>
          <Skeleton lines={3} textStyle="caption-regular" />
        </SkeletonGroup>
      </section>
    );
  }

  if (status === "not-found") {
    return (
      <section ref={ref} {...props} data-rssb="lookup-result" data-status={status} className={cn(panel, className)}>
        <EmptyState
          size="sm"
          variant="no-results"
          titleAs={Title}
          title={eligibility?.title ?? query}
          description={eligibility?.description}
          actions={actions}
        />
      </section>
    );
  }

  return (
    <section ref={ref} {...props} data-rssb="lookup-result" data-status={status} aria-labelledby={titleId} className={cn(panel, className)}>
      <div data-part="summary" className="flex flex-wrap items-center gap-12">
        <Avatar size="lg" kind={kind} name={name} decorative />
        <div className="flex min-w-0 flex-1 flex-col">
          <Title id={titleId} className="m-0 break-words text-content-bold">
            {name}
          </Title>
          {meta ? <p className={cn("m-0 text-caption-regular", colours.meta.fg)}>{meta}</p> : null}
        </div>
        <Badge variant={eligible ? "success" : "warning"} size="md" showIcon>
          {badge}
        </Badge>
      </div>
      {children ? <div data-part="details">{children}</div> : null}
      {eligibility ? (
        <Alert variant={eligible ? "success" : "warning"} title={eligibility.title}>
          {eligibility.description}
        </Alert>
      ) : null}
      {actions ? (
        <div data-part="actions" className="flex flex-col-reverse gap-12 sm:flex-row sm:flex-wrap sm:justify-end [&>*]:w-full sm:[&>*]:w-auto">
          {actions}
        </div>
      ) : null}
    </section>
  );
});
