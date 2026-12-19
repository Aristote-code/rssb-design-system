"use client";

import { Badge } from "@/registry/ui/badge";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { MasterDetail, MasterDetailItem, MasterDetailList } from "@/registry/ui/master-detail";

/* Kinyarwanda: longer row text wraps; the value and Badge keep their place at the end. */
export function Translated() {
  return (
    <div lang="rw">
      <MasterDetail
        defaultValue="a"
        text={{ close: "Funga" }}
        list={
          <MasterDetailList aria-label="Ibirego byo gusuzuma">
            <MasterDetailItem value="a" title="Uwase Diane" description="Kurara mu bitaro, Ibitaro byitiriwe Umwami Faisal" meta="86,500 RWF" badge={<Badge tone="warning">Kirasuzumwa</Badge>} />
            <MasterDetailItem value="b" title="Habimana Jean" description="Impanuka y'akazi, CHUK" meta="412,000 RWF" badge={<Badge tone="primary">Gishya</Badge>} />
          </MasterDetailList>
        }
        detailTitle="Ikirego CLM-2026-0142"
        detail={
          <DescriptionList aria-label="Ibisobanuro by'ikirego">
            <DescriptionItem label="Ibitaro">Ibitaro byitiriwe Umwami Faisal</DescriptionItem>
            <DescriptionItem label="Amafaranga" amount={86500} />
          </DescriptionList>
        }
      />
    </div>
  );
}
