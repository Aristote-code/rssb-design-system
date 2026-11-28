"use client";

import * as React from "react";
import { AuthLayout } from "@/registry/ui/auth-layout";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { LanguageSwitcher } from "@/registry/ui/language-switcher";
import { Link } from "@/registry/ui/link";
import { PhoneInput } from "@/registry/ui/phone-input";
import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

/* Sign in with a National ID or a phone number, and a password. */
export function SignIn() {
  const [method, setMethod] = React.useState("nid");
  return (
    <AuthLayout
      logo={<img src="/rssb-logo.svg" alt="RSSB" />}
      language={<LanguageSwitcher trigger="outline" setDocumentLang={false} />}
      title="Sign in"
      description="Use your National ID or phone number."
      footer={
        <>
          New to RSSB? <Link href="#register">Create an account</Link>
        </>
      }
    >
      <form className="flex flex-col gap-16" onSubmit={(e) => e.preventDefault()}>
        <SegmentedControl aria-label="Sign in with" value={method} onValueChange={setMethod} className="w-full">
          <SegmentedControlItem value="nid">National ID</SegmentedControlItem>
          <SegmentedControlItem value="phone">Phone number</SegmentedControlItem>
        </SegmentedControl>
        {method === "nid" ? (
          <Input required label="National ID" inputMode="numeric" autoComplete="username" />
        ) : (
          <PhoneInput required label="Phone number" autoComplete="username" />
        )}
        <Input required label="Password" type="password" autoComplete="current-password" />
        <div className="flex justify-end">
          <Link href="#forgot">Forgot password?</Link>
        </div>
        <Button type="submit" className="w-full">
          Sign in
        </Button>
        <Button type="button" variant="outline" leadingIcon="sms" className="w-full">
          Get a code by SMS instead
        </Button>
      </form>
    </AuthLayout>
  );
}
