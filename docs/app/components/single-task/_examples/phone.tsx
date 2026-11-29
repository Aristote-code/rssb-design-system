"use client";

import { ActionFooter } from "@/registry/ui/action-footer";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";
import { Link } from "@/registry/ui/link";
import { PageHeader } from "@/registry/ui/page-header";
import { PhotoCapture } from "@/registry/ui/photo-capture";

/* The same task on a phone, in Kinyarwanda (most pensioners read it first): the photo opens the
   front camera, the other way to do it is a link under the task, Send is in the sticky footer. */
export function LifeCertificatePhone() {
  return (
    <form lang="rw" noValidate className="flex flex-col gap-24" onSubmit={(e) => e.preventDefault()}>
      <PageHeader titleAs="h2" backHref="#home" backLabel="Ahabanza" title="Ohereza icyemezo cy'uko uriho" description="Rimwe mu mwaka, kugira ngo dukomeze kukwishyura pansiyo." />
      <Alert variant="warning" title="Bitarenze 31 Ukuboza 2026">
        Nitutakibona, pansiyo yawe izahagarara kugeza ucyohereje.
      </Alert>
      <PhotoCapture
        label="Ifoto y'isura yawe"
        hint="Reba kamera ahari urumuri, nta taratara cyangwa ingofero."
        frame="face"
        facing="user"
        required
        text={{ title: "Fata cyangwa uhitemo ifoto", choose: "Hitamo ifoto", take: "Fata ifoto", retake: "Ongera ufate", remove: (name) => `Siba ${name}` }}
      />
      <Checkbox label="Ndi Niyonsaba Jean Paul, kandi iyi foto ni iyanjye" required />
      <p className="m-0 text-content-regular text-secondary">
        Ntushobora gufata ifoto? <Link href="#book-visit">Saba gusura ishami</Link>
      </p>
      <ActionFooter position="sticky">
        <Button type="submit">Ohereza</Button>
      </ActionFooter>
    </form>
  );
}
