import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion";

export function AccountHelp() {
  return (
    <Accordion>
      <AccordionItem value="profile">
        <AccordionTrigger icon="user-edit">How do I update my phone number?</AccordionTrigger>
        <AccordionContent>Go to Profile, choose Phone number and confirm the code we send to the new number.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="password">
        <AccordionTrigger icon="lock">I forgot my password</AccordionTrigger>
        <AccordionContent>Choose Forgot password on the sign-in page; we send a code to your phone.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="statement">
        <AccordionTrigger icon="document-download">Where is my contribution statement?</AccordionTrigger>
        <AccordionContent>Under Contributions, choose the year and Download statement.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
