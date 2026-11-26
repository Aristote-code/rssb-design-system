import { Textarea } from "@/registry/ui/textarea";

export function MessageToRssb() {
  return (
    <Textarea
      label="Your message"
      hint="Do not include your PIN or password"
      required
      characterLimit={500}
      name="message"
      defaultValue="I changed my bank account in October and my pension for November went to the old account."
    />
  );
}
