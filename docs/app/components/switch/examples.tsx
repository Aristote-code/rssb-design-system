"use client";

import * as React from "react";
import { Switch } from "@/registry/ui/switch";

/*
 * Live examples for the Switch page. page.tsx prints each function's own source as the example's
 * code (exampleCode), so the Code tab is exactly what the Preview runs. Keep every example
 * self-contained: one top-level function per example, ending with a closing brace on its own line,
 * plus saveSetting when it saves.
 */

function saveSetting(id: string, on: boolean, { fail = false, ms = 1200 } = {}) {
  // Stands in for your API call: resolves after ms, or rejects when fail is set.
  return new Promise<void>((resolve, reject) => {
    setTimeout(() => (fail ? reject(new Error(`${id} not saved`)) : resolve()), ms);
  });
}

export function HeroExample() {
  return (
    <ul className="grid w-full max-w-measure-narrow">
      <li className="py-8">
        <Switch label="SMS reminders before each contribution is due" description="We text you 3 days before the due date" defaultChecked />
      </li>
      <li className="border-t border-default py-8">
        <Switch label="Email statements every month" />
      </li>
    </ul>
  );
}

export function OffExample() {
  return (
    <div className="w-full max-w-measure-narrow">
      <Switch label="Email statements every month" />
    </div>
  );
}

export function OnExample() {
  return (
    <div className="w-full max-w-measure-narrow">
      <Switch label="Email statements every month" defaultChecked />
    </div>
  );
}

export function MediumExample() {
  return (
    <ul className="grid w-full max-w-measure-narrow">
      <li>
        <Switch label="SMS reminders before each contribution is due" />
      </li>
      <li className="border-t border-default">
        <Switch label="Email statements every month" defaultChecked />
      </li>
    </ul>
  );
}

export function SmallExample() {
  return (
    <ul className="grid w-full max-w-measure-narrow">
      <li>
        <Switch size="sm" label="Alert me when a declaration is late" />
      </li>
      <li className="border-t border-default">
        <Switch size="sm" label="Alert me when a payment fails" defaultChecked />
      </li>
    </ul>
  );
}

export function DescriptionExample() {
  return (
    <div className="w-full max-w-measure-narrow">
      <Switch
        label="SMS reminders before each contribution is due"
        description="We text you 3 days before the due date, at the number on your account"
        defaultChecked
      />
    </div>
  );
}

export function LabelStartExample() {
  return (
    <ul className="grid w-full max-w-measure-narrow">
      <li className="py-8">
        <Switch label="Show amounts in RWF" defaultChecked />
      </li>
      <li className="border-t border-default py-8">
        <Switch label="Email me a copy of every payment receipt" description="Sent to the email address on your account" />
      </li>
    </ul>
  );
}

export function LabelEndExample() {
  return <Switch labelPosition="end" label="Show only late contributions" />;
}

export function DisabledOffExample() {
  return (
    <div className="w-full max-w-measure-narrow">
      <Switch
        label="SMS reminders before each contribution is due"
        description="Add a phone number to your account to get SMS reminders."
        disabled
      />
    </div>
  );
}

export function DisabledOnExample() {
  return (
    <div className="grid w-full max-w-measure-narrow gap-4">
      <Switch label="Email statements every month" disabled defaultChecked aria-describedby="statements-locked" />
      <p id="statements-locked" className="text-caption-regular text-secondary">
        Your employer sends your statements. Ask them to change this.
      </p>
    </div>
  );
}

export function LoadingExample() {
  const [on, setOn] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState("");

  async function change(next: boolean) {
    setOn(next);
    setSaving(true);
    setMessage("Saving…");
    try {
      await saveSetting("statements", next, { ms: 2000 });
      setMessage(next ? "Email statements are on." : "Email statements are off.");
    } catch {
      setOn(!next);
      setMessage("Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid w-full max-w-measure-narrow gap-4">
      <Switch label="Email statements every month" checked={on} loading={saving} onCheckedChange={change} />
      <p role="status" className="min-h-24 text-caption-regular text-secondary">
        {message}
      </p>
    </div>
  );
}

export function SaveFailsExample() {
  const [on, setOn] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState("");

  async function change(next: boolean) {
    setOn(next);
    setSaving(true);
    setMessage("");
    try {
      await saveSetting("sms-reminders", next, { fail: true });
      setMessage(next ? "SMS reminders are on." : "SMS reminders are off.");
    } catch {
      setOn(!next);
      setMessage(`Could not turn ${next ? "on" : "off"} SMS reminders. Check your connection and try again.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid w-full max-w-measure-narrow gap-4">
      <Switch
        label="SMS reminders before each contribution is due"
        description="We text you 3 days before the due date"
        checked={on}
        loading={saving}
        onCheckedChange={change}
      />
      <p role="status" className="min-h-24 text-caption-regular text-error">
        {message}
      </p>
    </div>
  );
}

export function KinyarwandaExample() {
  return (
    <div className="w-full max-w-measure-narrow">
      <Switch
        label={<span lang="rw">Ubutumwa bugufi bukwibutsa mbere y&apos;uko igihe cyo gutanga umusanzu wawe kigera, kugira ngo utazacikwa</span>}
        description={<span lang="rw">Tuzakoherereza ubutumwa bugufi iminsi itatu mbere y&apos;uko umusanzu wawe ugera ku gihe cyo kwishyurwa</span>}
        defaultChecked
      />
    </div>
  );
}

export function FrenchExample() {
  return (
    <div className="w-full max-w-measure-narrow">
      <Switch
        label={<span lang="fr">Relevés de cotisations envoyés chaque mois par courrier électronique à l&apos;adresse enregistrée sur votre compte</span>}
        description={<span lang="fr">Vous recevez un relevé au début de chaque mois, avec les cotisations versées par votre employeur</span>}
      />
    </div>
  );
}

export function ControlledExample() {
  const [statements, setStatements] = React.useState(true);
  const [pdf, setPdf] = React.useState(false);

  return (
    <ul className="grid w-full max-w-measure-narrow">
      <li className="py-8">
        <Switch label="Email statements every month" checked={statements} onCheckedChange={setStatements} />
      </li>
      <li className="border-t border-default py-8">
        <Switch
          label="Attach a PDF copy to each statement"
          description={statements ? "For your records or to send to your bank" : "Email statements every month must be on first."}
          checked={statements && pdf}
          disabled={!statements}
          onCheckedChange={setPdf}
        />
      </li>
    </ul>
  );
}

export function SettingsCardExample() {
  const [settings, setSettings] = React.useState([
    { id: "sms", label: "SMS reminders before each contribution is due", description: "We text you 3 days before the due date", on: true },
    { id: "email", label: "Email statements every month", description: "Sent to the email address on your account", on: false },
    { id: "rwf", label: "Show amounts in RWF", description: undefined, on: true },
  ]);
  const [saving, setSaving] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState("");

  async function change(id: string, next: boolean) {
    const setting = settings.find((s) => s.id === id)!;
    const set = (on: boolean) => setSettings((all) => all.map((s) => (s.id === id ? { ...s, on } : s)));
    set(next);
    setSaving(id);
    setMessage("Saving…");
    try {
      await saveSetting(id, next);
      setMessage(`${setting.label}: ${next ? "on" : "off"}. Saved.`);
    } catch {
      set(!next);
      setMessage(`Could not turn ${next ? "on" : "off"} ${setting.label.toLowerCase()}. Try again.`);
    } finally {
      setSaving(null);
    }
  }

  return (
    <section aria-labelledby="settings-card-title" className="grid w-full max-w-measure-narrow gap-8 rounded-lg border border-default bg-surface p-24">
      <h3 id="settings-card-title" className="text-content-bold text-primary">
        Notifications and display
      </h3>
      <ul className="grid">
        {settings.map((s, i) => (
          <li key={s.id} className={i > 0 ? "border-t border-default py-8" : "py-8"}>
            <Switch label={s.label} description={s.description} checked={s.on} loading={saving === s.id} onCheckedChange={(next) => change(s.id, next)} />
          </li>
        ))}
      </ul>
      <p role="status" className="min-h-24 text-caption-regular text-secondary">
        {message}
      </p>
    </section>
  );
}

export function NotificationSettingsExample() {
  return (
    <section aria-labelledby="notification-settings-title" className="grid w-full max-w-measure-narrow gap-16 rounded-lg border border-default bg-surface p-24">
      <h3 id="notification-settings-title" className="text-content-bold text-primary">
        Notifications
      </h3>
      <div className="grid gap-4">
        <h4 className="text-caption-bold text-secondary">By SMS</h4>
        <ul className="grid">
          <li className="py-8">
            <Switch label="SMS reminders before each contribution is due" description="We text you 3 days before the due date" defaultChecked />
          </li>
          <li className="border-t border-default py-8">
            <Switch label="SMS when your contribution is received" description="Sent when your employer's payment reaches RSSB" defaultChecked />
          </li>
        </ul>
      </div>
      <div className="grid gap-4">
        <h4 className="text-caption-bold text-secondary">By email</h4>
        <ul className="grid">
          <li className="py-8">
            <Switch label="Email statements every month" description="A statement of the contributions paid for you that month" defaultChecked />
          </li>
          <li className="border-t border-default py-8">
            <Switch label="Email when your yearly pension statement is ready" />
          </li>
        </ul>
      </div>
    </section>
  );
}

export function PrivacyExample() {
  const [hide, setHide] = React.useState(false);

  return (
    <section aria-labelledby="privacy-title" className="grid w-full max-w-measure-narrow gap-8 rounded-lg border border-default bg-surface p-24">
      <h3 id="privacy-title" className="text-content-bold text-primary">
        Privacy
      </h3>
      <ul className="grid">
        <li className="py-8">
          <Switch
            label="Hide amounts on screen"
            description="Useful when other people can see your screen. Amounts show as dots on every page."
            checked={hide}
            onCheckedChange={setHide}
          />
        </li>
        <li className="border-t border-default py-8">
          <Switch label="Leave amounts out of SMS messages" description="Messages say a payment was received, without the amount" />
        </li>
      </ul>
      <div className="flex flex-wrap items-baseline justify-between gap-8 rounded-md bg-subtle p-16">
        <span className="text-caption-regular text-secondary">Pension savings</span>
        <span className="text-content-bold text-primary">
          {hide ? (
            <>
              <span aria-hidden="true">RWF ••••••</span>
              <span className="sr-only">Hidden</span>
            </>
          ) : (
            "RWF 1,245,000"
          )}
        </span>
      </div>
    </section>
  );
}

export function DisplayExample() {
  const [rwf, setRwf] = React.useState(true);
  const months = [
    { month: "October 2026", amount: "45,000" },
    { month: "September 2026", amount: "45,000" },
    { month: "August 2026", amount: "43,500" },
  ];

  return (
    <section aria-labelledby="contributions-title" className="grid w-full max-w-measure-narrow gap-8">
      <div className="flex flex-wrap items-center justify-between gap-x-16">
        <h3 id="contributions-title" className="text-content-bold text-primary">
          Contributions
        </h3>
        <Switch labelPosition="end" label="Show amounts in RWF" checked={rwf} onCheckedChange={setRwf} />
      </div>
      <ul className="grid rounded-lg border border-default bg-surface px-16">
        {months.map((m, i) => (
          <li key={m.month} className={i > 0 ? "flex justify-between gap-16 border-t border-default py-12" : "flex justify-between gap-16 py-12"}>
            <span className="text-content-regular text-secondary">{m.month}</span>
            <span className="text-content-accent text-primary">{rwf ? `RWF ${m.amount}` : m.amount}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SecurityExample() {
  return (
    <section aria-labelledby="security-title" className="grid w-full max-w-measure-narrow gap-8 rounded-lg border border-default bg-surface p-24">
      <h3 id="security-title" className="text-content-bold text-primary">
        Sign-in and security
      </h3>
      <ul className="grid">
        <li className="py-8">
          <Switch
            label="Two-step verification by SMS"
            description="When you sign in on a new device, we text a 6-digit code to your phone number ending in 4512"
            defaultChecked
          />
        </li>
        <li className="border-t border-default py-8">
          <Switch label="Email me when someone signs in on a new device" defaultChecked />
        </li>
        <li className="border-t border-default py-8">
          <Switch label="Sign me out after 10 minutes without activity" description="Recommended on shared or public computers" />
        </li>
      </ul>
    </section>
  );
}

export function EmployerPortalExample() {
  return (
    <section aria-labelledby="employer-alerts-title" className="grid w-full max-w-measure-narrow gap-8 rounded-lg border border-default bg-surface p-24">
      <div className="grid gap-4">
        <h3 id="employer-alerts-title" className="text-content-bold text-primary">
          Alerts for your company
        </h3>
        <p className="text-caption-regular text-secondary">Sent to the HR email address on your employer account</p>
      </div>
      <ul className="grid">
        <li>
          <Switch size="sm" label="Notify me when an employee's contribution is late" description="The day after the due date" defaultChecked />
        </li>
        <li className="border-t border-default">
          <Switch size="sm" label="Notify me when a declaration is accepted" />
        </li>
        <li className="border-t border-default">
          <Switch size="sm" label="Notify me when a payment fails" defaultChecked />
        </li>
        <li className="border-t border-default">
          <Switch
            size="sm"
            label="Two-step verification by SMS"
            description="Required on every employer account, so it cannot be turned off."
            disabled
            defaultChecked
          />
        </li>
      </ul>
    </section>
  );
}

export function AccessibilityExample() {
  const [larger, setLarger] = React.useState(false);

  return (
    <section aria-labelledby="accessibility-title" className="grid w-full max-w-measure-narrow gap-8 rounded-lg border border-default bg-surface p-24">
      <h3 id="accessibility-title" className="text-content-bold text-primary">
        Accessibility
      </h3>
      <ul className="grid">
        <li className="py-8">
          <Switch label="Larger text" description="Makes text on every page bigger, as in the sample below" checked={larger} onCheckedChange={setLarger} />
        </li>
        <li className="border-t border-default py-8">
          <Switch label="Reduce motion" description="Stops sliding and fading on this site, whatever your device is set to" />
        </li>
      </ul>
      <p className={larger ? "rounded-md bg-subtle p-16 text-feature-standard text-primary" : "rounded-md bg-subtle p-16 text-content-regular text-primary"}>
        Your next contribution is due on 15 December.
      </p>
    </section>
  );
}
