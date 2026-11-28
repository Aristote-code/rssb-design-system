"use client";

/**
 * RSSB Timeline, TimelineItem and TimelineComment.
 *
 * What happened to a record, in order, each event joined to the next by a 1px line: the history of a
 * claim (submitted, documents added, status changed, approved, paid), the audit trail of a member's
 * record, the activity of an employer account, or the stages a case goes through, done and to come.
 * It is read, not operated: links and buttons inside an event (a document's View) are the only
 * controls.
 *
 *   Timeline         an ordered list (<ol>), named with aria-label ("Claim history"); newest first
 *                    in an activity feed, oldest first in a list of stages
 *   TimelineItem     one event (<li>): the indicator in a column at the start, then the title (who
 *                    or what, caption-bold, text-primary) with the time beside it (label-sm,
 *                    text-muted, a <time>), then what happened (caption-regular, text-secondary)
 *                    and any blocks under it (a TimelineComment, a DocumentItem, Badges for a status
 *                    change), space-8 apart; space-24 to the next event, a 1px line between
 *   indicator        one of: an Avatar (a person did it: avatar), a FeaturedIcon (the system or an
 *                    organisation did it: icon and tone), or a 24 status mark (a stage: status)
 *   TimelineComment  a comment or note someone wrote, in a bg-subtle box with radius-lg
 *
 * A stage (status) draws its mark and its share of the line: complete (status-success, the line
 * after it border-primary), current (a border-primary ring round a bg-primary dot), upcoming (a
 * border-soft ring, the title text-muted) or error (status-error). The status is also read: each
 * mark has words for screen readers ("Completed", "In progress", "Not started", "Failed").
 *
 * Measured from Untitled UI's activity feeds (40 avatar, 12 to the text, name 14 semibold with the
 * time 12 beside it, the action 14 under it, a 2px line between avatars, about 32 between events)
 * and AlignUI's vertical stepper (a 1px stroke-soft line, kept here); see docs/_review/d7/measurements.md.
 *
 * Needs: avatar.tsx, featured-icon.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every
 * class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "./avatar";
import { FeaturedIcon, type FeaturedIconTone } from "./featured-icon";
import { Icon, type IconName } from "./icon";

/** md (default): 40 indicators (Avatar md, FeaturedIcon md), for a page or a card. sm: 32 indicators, for a side panel, a Drawer or a phone. */
export type TimelineSize = "sm" | "md";
/** A stage: complete (done), current (in progress), upcoming (not reached yet) or error (failed, refused). */
export type TimelineStatus = "complete" | "current" | "upcoming" | "error";

/** The words read for each stage's mark, from the translation files; English by default. */
export type TimelineText = {
  complete: string;
  current: string;
  upcoming: string;
  error: string;
  unread: string;
};

export const defaultTimelineText: TimelineText = {
  complete: "Completed",
  current: "In progress",
  upcoming: "Not started",
  error: "Failed",
  unread: "Unread",
};

/**
 * Colour tokens per part, read by npm run check:contrast and npm run specs.
 *   title     who or what (text-primary) on the surface behind
 *   body      what happened (text-secondary)
 *   time      when (text-muted)
 *   upcoming  the title of a stage not reached yet (text-muted)
 *   comment   a comment's words (text-primary) on its bg-subtle box
 *   complete / error  the stage marks (status-success in text-success, status-error in text-error)
 * The line between events is decorative: border-default, border-primary after a complete stage.
 */
const colours = {
  title: {
    bg: "bg-surface",
    fg: "text-primary",
  },
  body: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
  time: {
    bg: "bg-surface",
    fg: "text-muted",
  },
  upcoming: {
    bg: "bg-surface",
    fg: "text-muted",
  },
  comment: {
    bg: "bg-subtle",
    fg: "text-primary",
  },
  complete: {
    bg: "bg-surface",
    fg: "text-success",
  },
  error: {
    bg: "bg-surface",
    fg: "text-error",
  },
};

/* The indicator column per size: Avatar and FeaturedIcon sizes, and the column's width so every
   event's text starts at the same place. A stage's 24 mark (and a plain dot) has a 24 column, so a
   list of stages lines its text up 36 from the start, as AlignUI's vertical stepper. */
const sizes: Record<TimelineSize, string> = { sm: "w-avatar-32", md: "w-avatar-40" };
const avatarSize = { sm: "sm", md: "md" } as const;

type TimelineContextValue = { size: TimelineSize; text: TimelineText };
const TimelineContext = React.createContext<TimelineContextValue>({ size: "md", text: defaultTimelineText });

export type TimelineProps = React.OlHTMLAttributes<HTMLOListElement> & {
  /** md (default): 40 indicators. sm: 32 indicators, for a side panel, a Drawer or a phone. */
  size?: TimelineSize;
  /** The words read for the stage marks and the unread dot, from the translation files. */
  text?: Partial<TimelineText>;
  /** TimelineItems, newest first in an activity feed, in order in a list of stages. */
  children: React.ReactNode;
};

/** An ordered list of events or stages, joined by a line. Name it with aria-label. */
export const Timeline = React.forwardRef<HTMLOListElement, TimelineProps>(function Timeline({ size = "md", text: textProp, className, children, ...props }, ref) {
  const s: TimelineSize = sizes[size] ? size : "md";
  const text = React.useMemo(() => ({ ...defaultTimelineText, ...textProp }), [textProp]);
  return (
    <TimelineContext.Provider value={{ size: s, text }}>
      <ol ref={ref} {...props} data-rssb="timeline" data-size={s} className={cn("m-0 flex min-w-0 list-none flex-col p-0 font-sans", className)}>
        {children}
      </ol>
    </TimelineContext.Provider>
  );
});

export type TimelineItemProps = Omit<React.LiHTMLAttributes<HTMLLIElement>, "title"> & {
  /** Who or what: the person's name ("Habimana Jean"), "System", or the stage ("Documents checked"). */
  title: React.ReactNode;
  /** When, as people read it: "2 hours ago", "12 Nov 2026, 10:42". */
  time?: React.ReactNode;
  /** The machine-readable time for the <time> element: "2026-11-12T10:42". */
  dateTime?: string;
  /** A person did it: their Avatar (name, and src when there is a photo). */
  avatar?: { name: string; src?: string };
  /** The system or an organisation did it: an RSSB icon in a FeaturedIcon (light). */
  icon?: IconName;
  /** The FeaturedIcon's colour with icon: primary (default), success, warning, error or neutral. */
  tone?: FeaturedIconTone;
  /** A stage: complete, current, upcoming or error. Draws the 24 status mark and colours the line after it. */
  status?: TimelineStatus;
  /** Marks an event the person has not seen: an 8 dot at the end, read as "Unread". */
  unread?: boolean;
  /** What happened (a sentence, with links or Badges), then any blocks: a TimelineComment, a DocumentItem. */
  children?: React.ReactNode;
};

function StatusMark({ status, text }: { status: TimelineStatus; text: TimelineText }) {
  const words = <span className="sr-only">{text[status]}</span>;
  if (status === "complete")
    return (
      <span data-part="mark" data-status="complete" className={cn("inline-flex size-icon-24 items-center justify-center", colours.complete.fg)}>
        <Icon name="status-success" size={24} variant="bulk" />
        {words}
      </span>
    );
  if (status === "error")
    return (
      <span data-part="mark" data-status="error" className={cn("inline-flex size-icon-24 items-center justify-center", colours.error.fg)}>
        <Icon name="status-error" size={24} variant="bulk" />
        {words}
      </span>
    );
  return (
    <span
      data-part="mark"
      data-status={status}
      className={cn("inline-flex size-icon-24 items-center justify-center rounded-full border-selection-mark-width border-solid", status === "current" ? "border-primary" : "border-soft")}
    >
      {status === "current" ? <span aria-hidden="true" className="size-8 rounded-full bg-primary" /> : null}
      {words}
    </span>
  );
}

/** One event or stage in a Timeline: its indicator, title, time and what happened. */
export const TimelineItem = React.forwardRef<HTMLLIElement, TimelineItemProps>(function TimelineItem(
  { title, time, dateTime, avatar, icon, tone = "primary", status, unread = false, className, children, ...props },
  ref,
) {
  const { size, text } = React.useContext(TimelineContext);
  const indicator = avatar ? (
    <Avatar size={avatarSize[size]} name={avatar.name} src={avatar.src} decorative />
  ) : icon ? (
    <FeaturedIcon icon={icon} tone={tone} size={size} />
  ) : status ? (
    <StatusMark status={status} text={text} />
  ) : (
    <span aria-hidden="true" className="mt-8 size-8 rounded-full bg-muted-hover" />
  );
  return (
    <li
      ref={ref}
      {...props}
      data-rssb="timeline-item"
      data-status={status}
      className={cn("group/timeline-item relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-12", className)}
    >
      <div data-part="indicator" className={cn("flex flex-col items-center", avatar || icon ? sizes[size] : "w-icon-24")}>
        {indicator}
        {/* The line to the next event; the last event has none. */}
        <span
          aria-hidden="true"
          data-part="line"
          className={cn("my-4 w-0 flex-1 border-s border-solid group-last/timeline-item:hidden", status === "complete" ? "border-primary" : "border-default")}
        />
      </div>
      <div data-part="content" className="flex min-w-0 flex-col gap-8 pb-24 group-last/timeline-item:pb-0">
        <div className={cn("flex min-w-0 flex-col", status && !avatar && !icon ? "pt-2" : "")}>
          <p className={cn("m-0 flex flex-wrap items-baseline gap-x-8 break-words pe-16")}>
            <span data-part="title" className={cn("text-caption-bold", status === "upcoming" ? colours.upcoming.fg : colours.title.fg)}>
              {title}
            </span>
            {time != null ? (
              <time data-part="time" dateTime={dateTime} className={cn("text-label-sm", colours.time.fg)}>
                {time}
              </time>
            ) : null}
          </p>
        </div>
        {children != null ? <div data-part="body" className={cn("-mt-8 flex min-w-0 flex-col gap-8 break-words text-caption-regular", colours.body.fg)}>{children}</div> : null}
      </div>
      {unread ? (
        <span data-part="unread" className="absolute end-0 top-8 size-8 rounded-full bg-primary">
          <span className="sr-only">{text.unread}</span>
        </span>
      ) : null}
    </li>
  );
});

export type TimelineCommentProps = React.HTMLAttributes<HTMLDivElement>;

/** A comment or note someone wrote on the record, in a bg-subtle box under the event. */
export const TimelineComment = React.forwardRef<HTMLDivElement, TimelineCommentProps>(function TimelineComment({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      {...props}
      data-rssb="timeline-comment"
      className={cn("mt-4 rounded-lg px-12 py-8 text-caption-regular break-words", colours.comment.bg, colours.comment.fg, className)}
    />
  );
});
