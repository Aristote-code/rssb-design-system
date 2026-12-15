import { TextChange } from "@/registry/ui/text-change";

export function EditedMessage() {
  return (
    <TextChange
      before="RSSB: Chantal, your household's Mutuelle de santé ends on 31 Dec. Renew it for 2027 to stay covered. Ref MS2612J609. Questions? Call 4044."
      after="RSSB: Chantal, your household's Mutuelle de santé ends on 31 Dec. Renew it for 2027 to stay covered. Ref MS2612J609. Help: call 4044."
    />
  );
}
