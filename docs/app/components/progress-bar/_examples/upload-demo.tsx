"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/registry/ui/button";
import { ProgressBar, type ProgressBarStatus } from "@/registry/ui/progress-bar";

type Upload = { value: number; status: ProgressBarStatus; hint: string };

export function PayslipUpload() {
  const [upload, setUpload] = useState<Upload | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  const start = (failAt?: number) => {
    clearInterval(timer.current);
    setUpload({ value: 0, status: "active", hint: "About 10 seconds left" });
    timer.current = setInterval(() => {
      setUpload((u) => {
        if (!u || u.status !== "active") return u;
        const value = Math.min(100, u.value + 8);
        if (failAt !== undefined && value >= failAt) {
          clearInterval(timer.current);
          return { value, status: "error", hint: "The connection was lost. Upload the file again" };
        }
        if (value === 100) {
          clearInterval(timer.current);
          return { value, status: "success", hint: "Uploaded" };
        }
        const seconds = Math.max(1, Math.round(((100 - value) / 8) * 0.4));
        return { value, status: "active", hint: seconds > 1 ? `About ${seconds} seconds left` : "About 1 second left" };
      });
    }, 400);
  };
  const cancel = () => {
    clearInterval(timer.current);
    setUpload(null);
  };

  return (
    <div className="grid gap-16 rounded-lg border border-default bg-surface p-24">
      {upload ? (
        <div className="flex items-start gap-8">
          <ProgressBar className="flex-1" label="payslip-november.pdf" value={upload.value} status={upload.status} hint={upload.hint} />
          {upload.status === "active" ? (
            <Button variant="ghost" size="sm" className="-my-8" onClick={cancel}>
              Cancel upload
            </Button>
          ) : null}
        </div>
      ) : (
        <p className="text-content-regular text-secondary">No file uploaded yet</p>
      )}
      <div className="flex flex-wrap gap-8">
        <Button variant="outline" onClick={() => start()}>
          Upload payslip
        </Button>
        <Button variant="outline" onClick={() => start(40)}>
          Upload and lose connection
        </Button>
      </div>
    </div>
  );
}
