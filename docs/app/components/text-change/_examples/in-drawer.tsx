import { DrawerDetail, DrawerDetails } from "@/registry/ui/drawer";
import { TextChange } from "@/registry/ui/text-change";

const before = "RSSB: Eric, we sent your pension of RWF 184,500 to your Bank of Kigali account on 12 Dec. Ref PY2612K221. Questions? Call 4044 free.";
const after = "RSSB: Eric, we sent your pension of RWF 184,500 to your Equity Bank account on 12 Dec. Ref PY2612K221. Questions? Call 4044 free.";

/* Inside a drawer's details: each text in its own block row, the row's label naming it. */
export function ChangesInDrawer() {
  return (
    <DrawerDetails>
      <DrawerDetail icon="message-text" label="Before" block>
        <TextChange before={before} after={after} show="before" />
      </DrawerDetail>
      <DrawerDetail icon="edit" label="After" block>
        <TextChange before={before} after={after} show="after" />
      </DrawerDetail>
    </DrawerDetails>
  );
}
