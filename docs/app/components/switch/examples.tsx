"use client";

import * as React from "react";
import { Switch, SwitchGroup } from "@/registry/ui/switch";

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
    <div className="grid">
      <Switch label="SMS reminders" description="We text you 3 days before each due date" defaultChecked />
      <Switch label="Email statements" description="Sent on the first day of each month" />
    </div>
  );
}

export function OffExample() {
  return <Switch label="Email statements" />;
}

export function OnExample() {
  return <Switch label="Email statements" defaultChecked />;
}

export function MediumExample() {
  return (
    <div className="grid">
      <Switch label="SMS reminders" />
      <Switch label="Email statements" defaultChecked />
    </div>
  );
}

export function SmallExample() {
  return (
    <div className="grid">
      <Switch size="sm" label="Late declaration alerts" />
      <Switch size="sm" label="Failed payment alerts" defaultChecked />
    </div>
  );
}

export function DescriptionExample() {
  return <Switch label="SMS reminders" description="We text you 3 days before each due date" defaultChecked />;
}

export function GroupExample() {
  return (
    <div className="grid">
      <Switch label="SMS reminders" description="We text you 3 days before each due date" defaultChecked />
      <Switch label="Email statements" description="Sent on the first day of each month" />
      <Switch label="Payment receipts by email" />
    </div>
  );
}

export function LabelStartExample() {
  return (
    <div className="grid w-full max-w-measure-narrow">
      <Switch labelPosition="start" label="SMS reminders" description="We text you 3 days before each due date" defaultChecked />
      <Switch labelPosition="start" label="Email statements" description="Sent on the first day of each month" />
      <Switch labelPosition="start" label="Show amounts in RWF" defaultChecked />
    </div>
  );
}

export function DisabledOffExample() {
  return <Switch label="SMS reminders" description="Add a phone number to your account to turn this on" disabled />;
}

export function DisabledOnExample() {
  return <Switch label="Email statements" description="Your employer manages this setting" disabled defaultChecked />;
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
    <div className="grid gap-4">
      <Switch label="Email statements" checked={on} loading={saving} onCheckedChange={change} />
      <p role="status" className="min-h-24 text-caption-regular text-muted">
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
      setMessage(`Could not turn ${next ? "on" : "off"} SMS reminders. Try again.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-4">
      <Switch label="SMS reminders" checked={on} loading={saving} onCheckedChange={change} />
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
        label={<span lang="rw">Ubutumwa bugufi bukwibutsa mbere y&apos;uko igihe cyo gutanga umusanzu wawe kigera</span>}
        description={<span lang="rw">Tuzakoherereza ubutumwa bugufi iminsi itatu mbere y&apos;itariki yo kwishyura</span>}
        defaultChecked
      />
    </div>
  );
}

export function FrenchExample() {
  return (
    <div className="w-full max-w-measure-narrow">
      <Switch
        label={<span lang="fr">Relevés de cotisations envoyés chaque mois par courrier électronique</span>}
        description={<span lang="fr">Envoyés à l&apos;adresse enregistrée sur votre compte, le premier jour du mois</span>}
      />
    </div>
  );
}

export function ControlledExample() {
  const [statements, setStatements] = React.useState(true);
  const [pdf, setPdf] = React.useState(false);

  return (
    <div className="grid">
      <Switch label="Email statements" checked={statements} onCheckedChange={setStatements} />
      <Switch
        label="Attach a PDF copy"
        description={statements ? "Added to each statement email" : "Turn on email statements first"}
        checked={statements && pdf}
        disabled={!statements}
        onCheckedChange={setPdf}
      />
    </div>
  );
}

export function SettingsCardExample() {
  const [settings, setSettings] = React.useState([
    { id: "sms", label: "SMS reminders", description: "We text you 3 days before each due date", on: true },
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
      <div className="grid">
        {settings.map((s) => (
          <Switch key={s.id} label={s.label} description={s.description} checked={s.on} loading={saving === s.id} onCheckedChange={(next) => change(s.id, next)} />
        ))}
      </div>
      <p role="status" className="min-h-24 text-caption-regular text-muted">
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
      <SwitchGroup legend="By SMS">
        <Switch label="SMS reminders" description="3 days before each due date" defaultChecked />
        <Switch label="SMS when a contribution is received" defaultChecked />
      </SwitchGroup>
      <SwitchGroup legend="By email">
        <Switch label="Email statements" description="On the first day of each month" defaultChecked />
        <Switch label="Email when the yearly pension statement is ready" />
      </SwitchGroup>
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
      <div className="grid">
        <Switch label="Hide amounts on screen" description="Amounts show as dots on every page" checked={hide} onCheckedChange={setHide} />
        <Switch label="Leave amounts out of SMS messages" />
      </div>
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
        <Switch label="Show amounts in RWF" checked={rwf} onCheckedChange={setRwf} />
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
      <div className="grid">
        <Switch label="Two-step verification by SMS" description="A 6-digit code goes to the phone number ending in 4512" defaultChecked />
        <Switch label="Email me when someone signs in on a new device" defaultChecked />
        <Switch label="Sign me out after 10 minutes without activity" description="Recommended on shared computers" />
      </div>
    </section>
  );
}

export function EmployerPortalExample() {
  return (
    <section aria-labelledby="employer-alerts-title" className="grid w-full max-w-measure-narrow gap-8 rounded-lg border border-default bg-surface p-24">
      <h3 id="employer-alerts-title" className="text-content-bold text-primary">
        Alerts for your company
      </h3>
      <div className="grid">
        <Switch size="sm" label="Late contribution alerts" description="The day after the due date" defaultChecked />
        <Switch size="sm" label="Accepted declaration alerts" />
        <Switch size="sm" label="Failed payment alerts" defaultChecked />
        <Switch size="sm" label="Two-step verification by SMS" description="Required on every employer account" disabled defaultChecked />
      </div>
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
      <div className="grid">
        <Switch label="Larger text" description="Makes text bigger on every page" checked={larger} onCheckedChange={setLarger} />
        <Switch label="Reduce motion" description="Stops sliding and fading on this site" />
      </div>
      <p className={larger ? "rounded-md bg-subtle p-16 text-feature-standard text-primary" : "rounded-md bg-subtle p-16 text-content-regular text-primary"}>
        Your next contribution is due on 15 December.
      </p>
    </section>
  );
}

export function SwitchGroupExample() {
  return (
    <SwitchGroup legend="Reminders" hint="Changes are saved as you make them">
      <Switch label="SMS reminders" description="We text you 3 days before each due date" defaultChecked />
      <Switch label="Email reminders" description="Sent a week before each due date" />
      <Switch label="Reminders in the RSSB app" description="On the morning of the due date" defaultChecked />
    </SwitchGroup>
  );
}

export function SwitchGroupStartExample() {
  return (
    <SwitchGroup legend="Display" labelPosition="start" className="w-full max-w-measure-narrow">
      <Switch label="Show amounts in RWF" defaultChecked />
      <Switch label="Hide amounts on screen" description="Amounts show as dots on every page" />
      <Switch label="Larger text" />
    </SwitchGroup>
  );
}

export function ConsentExample() {
  const [consents, setConsents] = React.useState([
    { id: "facilities", label: "Share my medical history with health facilities", description: "Doctors at a facility you visit can see past visits and prescriptions", on: true },
    { id: "employer", label: "Let my employer see my contribution history", description: "Your employer can check that each month was paid", on: false },
    { id: "research", label: "Use my information for research", description: "With your name and ID removed, to plan health services", on: false },
  ]);
  const [saving, setSaving] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState("");

  async function change(id: string, next: boolean) {
    const consent = consents.find((c) => c.id === id)!;
    const set = (on: boolean) => setConsents((all) => all.map((c) => (c.id === id ? { ...c, on } : c)));
    set(next);
    setSaving(id);
    setMessage("Saving…");
    try {
      await saveSetting(id, next);
      setMessage(next ? "Saved. You have given this consent." : "Saved. You have withdrawn this consent.");
    } catch {
      set(!next);
      setMessage("Your choice was not saved. Try again.");
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="grid w-full gap-8">
      <SwitchGroup legend="How we use your information" hint="You can change these at any time. Changes are saved as you make them.">
        <Switch label="Run my RSSB account" description="Needed to pay contributions and benefits, so it cannot be turned off" checked disabled />
        {consents.map((c) => (
          <Switch key={c.id} label={c.label} description={c.description} checked={c.on} loading={saving === c.id} onCheckedChange={(next) => change(c.id, next)} />
        ))}
      </SwitchGroup>
      <p role="status" className="min-h-24 text-caption-regular text-muted">
        {message}
      </p>
    </div>
  );
}

export function ConsentKinyarwandaExample() {
  return (
    <div lang="rw" className="w-full">
      <SwitchGroup legend="Uko dukoresha amakuru yawe" hint="Ushobora guhindura ibi igihe icyo ari cyo cyose">
        <Switch label="Gusangiza amavuriro amateka y'ubuvuzi bwanjye" description="Abaganga b'ivuriro ugiyeho babona inshuro wivurije n'imiti wahawe" defaultChecked />
        <Switch label="Kwemerera umukoresha wanjye kubona amateka y'imisanzu yanjye" description="Umukoresha wawe ashobora kugenzura ko buri kwezi kwishyuwe" />
      </SwitchGroup>
    </div>
  );
}
