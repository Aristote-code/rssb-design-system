import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Textarea } from "@/registry/ui/textarea";

export function ContactSupport() {
  return (
    <form noValidate className="grid gap-24">
      <Input label="Subject" required name="subject" defaultValue="Pension not received for November" />
      <Textarea
        label="Your message"
        hint="Up to 800 characters. Do not include your PIN or password: RSSB never asks for them."
        required
        characterLimit={800}
        countThreshold={0.8}
        rows={6}
        maxRows={14}
        name="message"
        autoComplete="off"
        defaultValue="My pension for November has not arrived in my account. October was paid on the 25th as usual."
      />
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Send message</Button>
      </div>
    </form>
  );
}
