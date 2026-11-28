"use client";

import * as React from "react";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { EditableCard } from "@/registry/ui/editable-card";
import { Input } from "@/registry/ui/input";

function wait(ms: number, fail = false) {
  return new Promise<void>((resolve, reject) => setTimeout(() => (fail ? reject(new Error("fail")) : resolve()), ms));
}

function Contact({ mode }: { mode: "sync" | "async" | "fail" | "invalid" }) {
  const [phone, setPhone] = React.useState("078 812 3456");
  const [error, setError] = React.useState("");
  return (
    <EditableCard
      title={`Contact details (${mode})`}
      description="We send reminders here"
      view={
        <DescriptionList layout="inline">
          <DescriptionItem label="Mobile number">{phone}</DescriptionItem>
        </DescriptionList>
      }
      onSave={async (data) => {
        const next = String(data.get("phone"));
        if (mode === "invalid" && next.replace(/\D/g, "").length < 10) {
          setError("Enter a 10-digit mobile number");
          return false;
        }
        if (mode === "async") await wait(800);
        if (mode === "fail") await wait(300, true);
        setPhone(next);
      }}
      onEditingChange={() => setError("")}
    >
      <Input label="Mobile number" type="tel" name="phone" defaultValue={phone} error={error || undefined} required />
      <Input label="Email address" type="email" name="email" defaultValue="uwase.aline@example.rw" required />
    </EditableCard>
  );
}

export function EditableCardCases() {
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 bg-page px-16 py-24 text-primary">
      <h1 className="m-0 text-heading-4">Editable card fixtures</h1>
      <div data-case="sync">
        <Contact mode="sync" />
      </div>
      <div data-case="async">
        <Contact mode="async" />
      </div>
      <div data-case="fail">
        <Contact mode="fail" />
      </div>
      <div data-case="invalid">
        <Contact mode="invalid" />
      </div>
      <div data-case="editing">
        <EditableCard title="Home address" defaultEditing view={<p className="m-0 text-content-regular">Gasabo, Kimironko</p>}>
          <Input label="District" name="district" defaultValue="Gasabo" required />
        </EditableCard>
      </div>
      <div data-case="read-only">
        <EditableCard title="Identity" description="From the national population register" readOnly view={<p className="m-0 text-content-regular">Uwase Aline</p>}>
          {null}
        </EditableCard>
      </div>
      <div data-case="long" lang="fr">
        <EditableCard
          title="Coordonnées pour les rappels et les courriers de la RSSB"
          description="Nous envoyons ici les rappels de cotisation et les relevés annuels"
          text={{ edit: "Modifier", cancel: "Annuler", save: "Enregistrer les modifications", saved: "Modifications enregistrées" }}
          view={<p className="m-0 text-content-regular">078 812 3456</p>}
        >
          <Input label="Numéro de mobile" type="tel" name="fr-phone" defaultValue="078 812 3456" required />
        </EditableCard>
      </div>
    </main>
  );
}
