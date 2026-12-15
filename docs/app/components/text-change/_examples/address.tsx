import { TextChange } from "@/registry/ui/text-change";

/* A short field corrected: only the words that changed are marked, the rest reads as it was. */
export function CorrectedAddress() {
  return <TextChange before="KG 11 Ave, Kacyiru, Gasabo, Kigali" after="KG 17 Ave, Kimihurura, Gasabo, Kigali" />;
}
