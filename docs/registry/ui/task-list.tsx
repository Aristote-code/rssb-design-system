"use client";

/**
 * RSSB TaskList, TaskListItem and TaskListSummary.
 *
 * The tasks someone must finish before they can submit something, in any order they like: an
 * employer's onboarding, a member's Ejo Heza registration, "what you still need to do" on a claim.
 * Each task is a row with its name (a link to do it), an optional hint, and its status at the end.
 * A summary line over the list says how far they are ("3 of 5 tasks completed"). Modelled on the
 * GOV.UK task list: the whole row is the link's target, the status is a word, and a task that
 * cannot start yet is plain text, not a link.
 *
 *   TaskList         a <div> holding the list (<ul>, named by the title) with an optional title (h2 by default, highlight-medium) and
 *                    the summary line (caption-medium, text-secondary) counted from its items
 *   TaskListItem     one task (<li>): the name (content-accent, an underlined text-link) with its
 *                    hint under it (caption-regular, text-secondary), and the status at the end:
 *                    a Badge sm with its dot (not started: primary, in progress: warning,
 *                    completed: success) or, for "cannot start yet", the words in text-muted
 *   TaskListSummary  the summary line on its own, for tasks split over several TaskLists under
 *                    their own headings (GOV.UK's grouped task list)
 *
 * Rows are 16 above and below the text, a border-default line between them and above the first;
 * the row turns bg-subtle under the pointer, and a press anywhere on it follows the link.
 *
 * Needs: badge.tsx, link.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every
 * class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Badge, type BadgeVariant } from "./badge";
import { Link } from "./link";

/** not-started (the task can be done now), in-progress (begun, not finished), completed, or cannot-start (waits for another task). */
export type TaskStatus = "not-started" | "in-progress" | "completed" | "cannot-start";

/** Every word the task list prints or reads, from the translation files; English by default. */
export type TaskListText = {
  /** The status words. */
  status: Record<TaskStatus, string>;
  /** The summary line: "3 of 5 tasks completed". */
  summary: (completed: number, total: number) => string;
};

/** The text prop: any status word, and the summary. */
export type TaskListTextInput = { status?: Partial<Record<TaskStatus, string>>; summary?: (completed: number, total: number) => string };

export const defaultTaskListText: TaskListText = {
  status: {
    "not-started": "Not started",
    "in-progress": "In progress",
    completed: "Completed",
    "cannot-start": "Cannot start yet",
  },
  summary: (completed, total) => `${completed} of ${total} tasks completed`,
};

/**
 * Colour tokens per part, read by npm run check:contrast and npm run specs.
 *   title    the list's heading (text-primary)
 *   summary  "3 of 5 tasks completed" (text-secondary)
 *   name     a task's link (text-link; text-link-hover under the pointer)
 *   hint     the line under the name (text-secondary)
 *   waiting  the name and status words of a task that cannot start yet (text-muted)
 *   rowHover the row under the pointer (bg-subtle), its words still text-link and text-secondary
 * The lines between rows are decorative: border-default.
 */
const colours = {
  title: {
    bg: "bg-surface",
    fg: "text-primary",
  },
  summary: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
  name: {
    bg: "bg-surface",
    fg: "text-link",
    fgHover: "hover:text-link-hover",
  },
  hint: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
  waiting: {
    bg: "bg-surface",
    fg: "text-muted",
  },
  rowHover: {
    bg: "bg-subtle",
    fg: "text-secondary",
  },
};

/* The Badge per status that has one; cannot-start is words in text-muted. */
const statusBadge: Record<Exclude<TaskStatus, "cannot-start">, BadgeVariant> = {
  "not-started": "primary",
  "in-progress": "warning",
  completed: "success",
};

type TaskListContextValue = { text: TaskListText; idBase: string };
const TaskListContext = React.createContext<TaskListContextValue | null>(null);

/** Count the statuses of the TaskListItems among children (also inside fragments). */
function countTasks(children: React.ReactNode) {
  let total = 0;
  let completed = 0;
  const walk = (nodes: React.ReactNode) =>
    React.Children.forEach(nodes, (child) => {
      if (!React.isValidElement(child)) return;
      if (child.type === React.Fragment) return walk((child.props as { children?: React.ReactNode }).children);
      /* Read the item's props, not its type: an item rendered by a server page reaches this client
         component as a reference, not the TaskListItem function itself. */
      const p = child.props as { status?: unknown; title?: unknown };
      const status = p.status as TaskStatus;
      if (typeof status === "string" && status in defaultTaskListText.status && "title" in p) {
        total += 1;
        if (status === "completed") completed += 1;
      }
    });
  walk(children);
  return { total, completed };
}

export type TaskListSummaryProps = React.HTMLAttributes<HTMLParagraphElement> & {
  /** How many tasks are completed. */
  completed: number;
  /** How many tasks there are in all. */
  total: number;
  /** The words, from the translation files. */
  text?: TaskListTextInput;
};

/** The summary line on its own ("3 of 5 tasks completed"), for tasks split over several TaskLists. */
export const TaskListSummary = React.forwardRef<HTMLParagraphElement, TaskListSummaryProps>(function TaskListSummary(
  { completed, total, text: textProp, className, ...props },
  ref,
) {
  const text = { ...defaultTaskListText, ...textProp, status: { ...defaultTaskListText.status, ...textProp?.status } };
  return (
    <p ref={ref} {...props} data-rssb="task-list-summary" className={cn("m-0 font-sans text-caption-medium", colours.summary.fg, className)}>
      {text.summary(completed, total)}
    </p>
  );
});

export type TaskListProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> & {
  /** The heading over the list: "Register your company", "Before you can submit". Leave it out when the page title says it. */
  title?: React.ReactNode;
  /** The heading's element: h2 (default) under the page's h1, h3 inside a section. */
  titleAs?: "h2" | "h3";
  /** Shows "3 of 5 tasks completed" under the title, counted from the items (default true). false when a TaskListSummary over several lists says it. */
  showSummary?: boolean;
  /** The words, from the translation files. */
  text?: TaskListTextInput;
  /** TaskListItem elements, in the order people usually do them. */
  children: React.ReactNode;
};

/** A list of tasks to finish in any order, each with its status, and how many are done. */
export const TaskList = React.forwardRef<HTMLDivElement, TaskListProps>(function TaskList(
  { title, titleAs: Title = "h2", showSummary = true, text: textProp, className, children, "aria-label": ariaLabel, ...props },
  ref,
) {
  const text = React.useMemo(() => ({ ...defaultTaskListText, ...textProp, status: { ...defaultTaskListText.status, ...textProp?.status } }), [textProp]);
  const idBase = React.useId().replace(/:/g, "");
  const { total, completed } = countTasks(children);
  const titleId = `${idBase}-title`;
  const summaryId = `${idBase}-summary`;
  const hasTitle = title !== undefined && title !== null && title !== false;
  return (
    <TaskListContext.Provider value={{ text, idBase }}>
      <div ref={ref} {...props} data-rssb="task-list" className={cn("flex min-w-0 flex-col gap-16 font-sans", className)}>
        {hasTitle || showSummary ? (
          <div className="flex flex-col gap-4">
            {hasTitle ? (
              <Title id={titleId} data-part="title" className={cn("m-0 break-words text-highlight-medium", colours.title.fg)}>
                {title}
              </Title>
            ) : null}
            {showSummary && total > 0 ? <TaskListSummary id={summaryId} data-part="summary" completed={completed} total={total} text={text} /> : null}
          </div>
        ) : null}
        <ul data-part="list" aria-labelledby={hasTitle ? titleId : undefined} aria-label={hasTitle ? undefined : ariaLabel} aria-describedby={showSummary && total > 0 ? summaryId : undefined} className="m-0 list-none border-0 border-t border-solid border-default p-0">
          {children}
        </ul>
      </div>
    </TaskListContext.Provider>
  );
});

export type TaskListItemProps = Omit<React.LiHTMLAttributes<HTMLLIElement>, "title"> & {
  /** The task, a short noun phrase or a verb and its thing: "Company details", "Add your employees". */
  title: React.ReactNode;
  /** Where the task is done. Left out (and ignored) while the task cannot start. */
  href?: string;
  /** not-started, in-progress, completed or cannot-start. */
  status: TaskStatus;
  /** One short line under the name: what the task needs, or why it cannot start yet ("Finish Company details first"). */
  hint?: React.ReactNode;
};

/** One task: its name (a link to do it), an optional hint, and its status at the end. The whole row follows the link. */
export const TaskListItem = React.forwardRef<HTMLLIElement, TaskListItemProps>(function TaskListItem(
  { title, href, status, hint, className, id, ...props },
  ref,
) {
  const ctx = React.useContext(TaskListContext);
  const auto = React.useId().replace(/:/g, "");
  if (!ctx && process.env.NODE_ENV !== "production") console.warn("TaskListItem: put it inside a TaskList.");
  const text = ctx?.text ?? defaultTaskListText;
  const base = id ?? `${ctx?.idBase ?? "task"}-${auto}`;
  const hintId = `${base}-hint`;
  const statusId = `${base}-status`;
  const waiting = status === "cannot-start";
  const linked = !waiting && Boolean(href);
  const hasHint = hint !== undefined && hint !== null && hint !== false && hint !== "";
  return (
    <li
      ref={ref}
      id={id}
      {...props}
      data-rssb="task-list-item"
      data-status={status}
      className={cn(
        "relative flex flex-col gap-8 border-0 border-b border-solid border-default px-12 py-16 sm:flex-row sm:items-start sm:justify-between sm:gap-16",
        "transition-colors duration-fast ease-standard motion-reduce:transition-none",
        linked && cn("hover:bg-subtle"),
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-4">
        <span data-part="name" className={cn("break-words text-content-accent", waiting ? colours.waiting.fg : colours.title.fg)}>
          {linked ? (
            <Link href={href} aria-describedby={[hasHint ? hintId : null, statusId].filter(Boolean).join(" ")} className="after:absolute after:inset-0 after:content-['']">
              {title}
            </Link>
          ) : (
            title
          )}
        </span>
        {hasHint ? (
          <span id={hintId} data-part="hint" className={cn("break-words text-caption-regular", waiting ? colours.waiting.fg : colours.hint.fg)}>
            {hint}
          </span>
        ) : null}
      </div>
      <span id={statusId} data-part="status" className="flex shrink-0">
        {waiting ? (
          <span className={cn("text-caption-medium", colours.waiting.fg)}>{text.status[status]}</span>
        ) : (
          <Badge variant={statusBadge[status]} showDot>
            {text.status[status]}
          </Badge>
        )}
      </span>
    </li>
  );
});
