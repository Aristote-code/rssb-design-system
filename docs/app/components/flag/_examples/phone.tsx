import { PhoneInput } from "@/registry/ui/phone-input";

/* Where a flag goes: the Phone input's country button, before the calling code. */
export function FlagInPhoneInput() {
  return <PhoneInput label="Mobile number" hint="We send payment updates by text message" required />;
}
