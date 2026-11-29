"use client";

import { AuthLayout } from "@/registry/ui/auth-layout";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Link } from "@/registry/ui/link";
import { LayoutShell } from "./shell";

/* L9 Auth: the public shell with the Auth layout in its main region. */
export function AuthPageLayout() {
  return (
    <LayoutShell id="l9" variant="public">
      <AuthLayout
        title="Sign in"
        description="Use your National ID and password."
        footer={
          <>
            New to RSSB? <Link href="#l9-register">Create an account</Link>
          </>
        }
      >
        <form className="flex flex-col gap-16" onSubmit={(e) => e.preventDefault()}>
          <Input required label="National ID" inputMode="numeric" autoComplete="username" />
          <Input required label="Password" type="password" autoComplete="current-password" />
          <Button type="submit" className="w-full">Sign in</Button>
        </form>
      </AuthLayout>
    </LayoutShell>
  );
}
