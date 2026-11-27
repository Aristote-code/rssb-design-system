import { ProgressBar } from "@/registry/ui/progress-bar";

export function SendingDeclaration() {
  return <ProgressBar label="Sending your declaration" value={20} />;
}
