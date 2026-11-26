import { Button } from "@/registry/ui/button";

/* The content of the "Delete dependant?" dialog: title, what will be lost, then the footer. */
export default function DeleteDependantDialog() {
  return (
    <div className="flex w-full max-w-measure-narrow flex-col gap-16">
      <h4 className="text-highlight-medium text-primary">Delete dependant?</h4>
      <p className="text-content-regular text-primary">
        Keza Uwase will lose medical cover from today. You cannot undo this.
      </p>
      <div className="flex flex-wrap justify-end gap-8 pt-8">
        <Button variant="outline">Cancel</Button>
        <Button variant="destructive-confirm">Delete dependant</Button>
      </div>
    </div>
  );
}
