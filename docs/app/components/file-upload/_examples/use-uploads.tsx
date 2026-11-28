"use client";

import * as React from "react";
import { FileUploadItem } from "@/registry/ui/file-upload";

/** A stand-in for the product's upload: each file goes from 0 to 100 in a few seconds. */
export type Upload = { id: number; name: string; size: number; progress: number; status: "uploading" | "complete" | "error"; error?: string };

const NONE: string[] = [];

export function useUploads(initial: Upload[] = [], failNames: string[] = NONE) {
  const [uploads, setUploads] = React.useState<Upload[]>(initial);
  const next = React.useRef(initial.length + 1);
  React.useEffect(() => {
    if (!uploads.some((u) => u.status === "uploading")) return;
    const timer = window.setInterval(() => {
      setUploads((list) =>
        list.map((u) => {
          if (u.status !== "uploading") return u;
          const progress = Math.min(100, u.progress + 20);
          if (failNames.includes(u.name) && progress >= 60) return { ...u, progress, status: "error", error: "The upload stopped. Check your connection and try again" };
          return progress === 100 ? { ...u, progress, status: "complete" } : { ...u, progress };
        }),
      );
    }, 600);
    return () => window.clearInterval(timer);
  }, [uploads, failNames]);
  const add = (files: File[]) => setUploads((list) => [...list, ...files.map((f) => ({ id: next.current++, name: f.name, size: f.size, progress: 0, status: "uploading" as const }))]);
  const remove = (id: number) => setUploads((list) => list.filter((u) => u.id !== id));
  const retry = (id: number) => setUploads((list) => list.map((u) => (u.id === id ? { ...u, progress: 0, status: "uploading", error: undefined, name: u.name } : u)));
  const rows = uploads.map((u) => (
    <FileUploadItem key={u.id} name={u.name} size={u.size} status={u.status} progress={u.progress} error={u.error} timeLeft={u.status === "uploading" ? "About 3 seconds left" : undefined} onCancel={() => remove(u.id)} onRemove={() => remove(u.id)} onRetry={() => retry(u.id)} />
  ));
  return { uploads, add, remove, rows };
}
