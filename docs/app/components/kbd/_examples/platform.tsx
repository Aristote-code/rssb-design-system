import { Kbd } from "@/registry/ui/kbd";

/* Show the key the person has: ⌘ on Apple devices, Ctrl elsewhere. Detect once, on the client. */
export function PlatformKeys() {
  return (
    <dl className="m-0 grid grid-cols-[auto_auto] items-center justify-start gap-x-24 gap-y-12 font-sans">
      <dt className="text-caption-medium text-secondary">Mac, iPhone, iPad</dt>
      <dd className="m-0 flex items-center gap-4">
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </dd>
      <dt className="text-caption-medium text-secondary">Windows, Linux, Android</dt>
      <dd className="m-0 flex items-center gap-4">
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </dd>
    </dl>
  );
}
