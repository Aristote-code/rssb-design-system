"use client";

import * as React from "react";
import { NoNotificationsIllustration } from "@/registry/illustrations/no-notifications";
import { NotificationCenter, type NotificationItem } from "@/registry/ui/notification-center";

const RW: NotificationItem[] = [
  {
    id: "rw1",
    group: "Uyu munsi",
    icon: "tick-circle",
    tone: "success",
    title: "Ubusabe CLM-2026-0142 bwemejwe",
    body: "Amafaranga 86,500 RWF azagera kuri konti yawe bitarenze ku wa 2 Ukuboza.",
    time: "Amasaha 2 ashize",
    dateTime: "2026-11-28T08:40",
    href: "#rw/claims",
    unread: true,
  },
  {
    id: "rw2",
    group: "Ejo",
    icon: "document-text",
    title: "Raporo y'Ugushyingo yabonetse",
    time: "Ejo, 14:20",
    dateTime: "2026-11-27T14:20",
    href: "#rw/statements",
  },
];

const FR: NotificationItem[] = [
  {
    id: "fr1",
    group: "Aujourd'hui",
    icon: "tick-circle",
    tone: "success",
    title: "Demande CLM-2026-0142 approuvée",
    body: "86 500 RWF arriveront sur votre compte bancaire avant le 2 décembre.",
    time: "Il y a 2 heures",
    dateTime: "2026-11-28T08:40",
    href: "#fr/claims",
    unread: true,
  },
];

export function TranslatedNotifications() {
  const [rw, setRw] = React.useState(RW);
  const [fr, setFr] = React.useState(FR);
  return (
    <div className="flex flex-wrap items-center gap-24">
      <div lang="rw">
        <NotificationCenter
          items={rw}
          onMarkAllRead={() => setRw((list) => list.map((n) => ({ ...n, unread: false })))}
          viewAllHref="#rw/notifications"
          emptyMedia={<NoNotificationsIllustration />}
          text={{
            title: "Ubutumwa",
            countLabel: "bushya",
            all: "Byose",
            unread: "Bitarasomwa",
            markAllRead: "Shyira byose nk'ibyasomwe",
            markedAllRead: "Ubutumwa bwose bwashyizwe nk'ubwasomwe",
            viewAll: "Reba ubutumwa bwose",
            close: "Funga",
            emptyTitle: "Nta butumwa buraza",
            emptyDescription: "Tuzakumenyesha hano igihe hari icyo ukeneye gukora.",
            emptyUnreadTitle: "Nta butumwa butarasomwa",
            emptyUnreadDescription: "Wasomye byose.",
          }}
        />
      </div>
      <div lang="fr">
        <NotificationCenter
          items={fr}
          onMarkAllRead={() => setFr((list) => list.map((n) => ({ ...n, unread: false })))}
          viewAllHref="#fr/notifications"
          emptyMedia={<NoNotificationsIllustration />}
          text={{
            title: "Notifications",
            countLabel: "nouvelles",
            all: "Toutes",
            unread: "Non lues",
            markAllRead: "Tout marquer comme lu",
            markedAllRead: "Toutes les notifications sont marquées comme lues",
            viewAll: "Voir toutes les notifications",
            close: "Fermer",
            emptyTitle: "Aucune notification",
            emptyDescription: "Nous vous préviendrons ici quand une action sera nécessaire.",
            emptyUnreadTitle: "Aucune notification non lue",
            emptyUnreadDescription: "Vous êtes à jour.",
          }}
        />
      </div>
    </div>
  );
}
