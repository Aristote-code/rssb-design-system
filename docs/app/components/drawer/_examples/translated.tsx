"use client";

import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerDetail, DrawerDetails, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";
import type { IconName } from "@/registry/ui/icon";

const WORDS = {
  fr: {
    trigger: "Voir le membre",
    description: "Les informations du membre enregistrées à la RSSB.",
    rows: [
      ["personalcard", "Numéro d’identité nationale", "1 1990 8 0012345 6 78"],
      ["building", "Employeur", "Kigali Heights Ltd"],
      ["health", "Régime d’assurance maladie", "Assurance maladie communautaire"],
      ["calendar", "Membre depuis le", "3 février 2014"],
    ] as [IconName, string, string][],
    close: "Fermer",
    edit: "Modifier les informations du membre",
  },
  rw: {
    trigger: "Reba umunyamuryango",
    description: "Amakuru y’umunyamuryango abitswe na RSSB.",
    rows: [
      ["personalcard", "Nimero y’indangamuntu", "1 1990 8 0012345 6 78"],
      ["building", "Umukoresha", "Kigali Heights Ltd"],
      ["health", "Ubwishingizi bw’indwara", "Mituweli"],
      ["calendar", "Umunyamuryango kuva", "3 Gashyantare 2014"],
    ] as [IconName, string, string][],
    close: "Funga",
    edit: "Hindura amakuru y’umunyamuryango",
  },
};

export function MemberDetailsTranslated() {
  return (
    <div className="flex flex-wrap justify-center gap-12">
      {(["fr", "rw"] as const).map((lang) => {
        const w = WORDS[lang];
        return (
          <Drawer key={lang}>
            <DrawerTrigger>
              <Button variant="outline" lang={lang}>
                {w.trigger}
              </Button>
            </DrawerTrigger>
            <DrawerContent lang={lang} text={{ close: w.close }}>
              <DrawerHeader icon="user">
                <DrawerTitle>Mugisha Eric</DrawerTitle>
                <DrawerDescription>{w.description}</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <DrawerDetails>
                  {w.rows.map(([icon, label, value]) => (
                    <DrawerDetail key={label} icon={icon} label={label}>
                      {value}
                    </DrawerDetail>
                  ))}
                </DrawerDetails>
              </DrawerBody>
              <DrawerFooter>
                <DrawerClose>
                  <Button variant="outline">{w.close}</Button>
                </DrawerClose>
                <Button leadingIcon="edit">{w.edit}</Button>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        );
      })}
    </div>
  );
}
