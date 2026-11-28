"use client";

import * as React from "react";
import { Tag, TagGroup } from "@/registry/ui/tag";

const TOPICS = ["Payment reminders", "Claim updates", "Pension news", "New services"];

export function NotificationTopics() {
  const [on, setOn] = React.useState(["Payment reminders", "Claim updates"]);
  return (
    <fieldset className="grid gap-12">
      <legend className="text-content-bold text-primary">Text messages about</legend>
      <TagGroup label="Notification topics">
        {TOPICS.map((t) => (
          <Tag key={t} selected={on.includes(t)} onSelectedChange={(next) => setOn((all) => (next ? [...all, t] : all.filter((x) => x !== t)))}>
            {t}
          </Tag>
        ))}
      </TagGroup>
    </fieldset>
  );
}
