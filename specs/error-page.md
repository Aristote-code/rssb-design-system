# Error pages: rules for agents

The page shown when a page cannot be shown: not found (404), no access (403), a server error (500) or maintenance. The kind's illustration, a code, a plain title and description, a way back and the main action, and a reference for support. Facts (props, values, tokens) are in [error-page.spec.json](error-page.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/error-page.tsx` to `components/ui/error-page.tsx` unchanged, with the illustrations it imports (`docs/registry/illustrations/`: no-results, no-access, could-not-load, maintenance and parts), then:

```tsx
import { Button } from "@/components/ui/button";
import { ErrorPage } from "@/components/ui/error-page";

export default function NotFoundPage() {
  return (
    <main>
      <ErrorPage kind="not-found" actions={<Button leadingIcon="home">Go to dashboard</Button>} />
    </main>
  );
}
```

## Rules

1. **A whole page that cannot be shown.** A part of a page that failed is an EmptyState with the error variant; a failed action on a working page is an `Alert`.
2. **`kind` sets the illustration, the code and the default words.** Replace `title` and `description` when you know more (why the page is gone, until when the service is down).
3. **Two actions at most:** a safe way back (outline), then the main action (primary) last. The main action animates the illustration.
4. **Server errors always show `reference`,** and a help line in `children` to quote it on.
5. **Maintenance** says until when and what is not affected; it has no code.
6. **The title is the page's h1, and its size follows the page.** Inside a signed-in App shell (staff, employer, member) set `inShell`: the shell stays, the error takes the main region and its title is the product page title (feature-bold, as a PageHeader title). On a public page or a page of its own leave it off: the title is heading-3. The TopBar never holds the h1 here; `titleAs="h2"` only where the page already has its h1.
7. **Plain words:** no jokes, no "Oops", no blame, no technical detail. Send the matching HTTP status.

## Good examples

### No access, inside the App shell

```tsx
import { Button } from "@/components/ui/button";
import { ErrorPage } from "@/components/ui/error-page";

export function CaseForbidden() {
  return (
    <ErrorPage
      inShell
      kind="forbidden"
      description="Case CL-2026-00418 belongs to the Huye branch. Ask your branch manager if you need to work on it."
      actions={
        <>
          <Button variant="outline" leadingIcon="arrow-left">Go back</Button>
          <Button asChild><a href="/queue">Go to my queue</a></Button>
        </>
      }
    />
  );
}
```

### Not found

```tsx
import { Button } from "@/components/ui/button";
import { ErrorPage } from "@/components/ui/error-page";

export function NotFound() {
  return (
    <ErrorPage
      kind="not-found"
      actions={
        <>
          <Button variant="outline" leadingIcon="arrow-left">Go back</Button>
          <Button leadingIcon="home">Go to dashboard</Button>
        </>
      }
    />
  );
}
```

### No access, with the way to get it

```tsx
import { Button } from "@/components/ui/button";
import { ErrorPage } from "@/components/ui/error-page";

export function NoAccess() {
  return (
    <ErrorPage
      kind="forbidden"
      description="Claims approval is open to claims officers. Ask your branch manager to add the role to your account."
      actions={<Button leadingIcon="message-text">Request access</Button>}
    />
  );
}
```

### A server error with a reference

```tsx
import { Button } from "@/components/ui/button";
import { ErrorPage } from "@/components/ui/error-page";

export function ServerError({ reference }: { reference: string }) {
  return (
    <ErrorPage kind="server-error" reference={reference} actions={<Button leadingIcon="refresh">Try again</Button>}>
      If it keeps happening, call RSSB on 4044 and give the reference below.
    </ErrorPage>
  );
}
```

### Maintenance

```tsx
import { Button } from "@/components/ui/button";
import { ErrorPage } from "@/components/ui/error-page";

export function Maintenance() {
  return (
    <ErrorPage
      kind="maintenance"
      description="The employer portal is down for planned maintenance until 06:00 on Sunday 30 November."
      actions={<Button leadingIcon="global">Check service status</Button>}
    />
  );
}
```

## Bad examples, with the fix

### A kind that does not exist

```tsx bad unknown-value
import { ErrorPage } from "@/components/ui/error-page";

export function Oops() {
  return <ErrorPage kind="404" />;
}
```

Fix: `kind="not-found"`.

### A prop the component does not have

```tsx bad unknown-prop
import { ErrorPage } from "@/components/ui/error-page";

export function WithTrace() {
  return <ErrorPage kind="server-error" stackTrace="TypeError at /claims" />;
}
```

Fix: give the `reference` from the server's log; never technical detail.
