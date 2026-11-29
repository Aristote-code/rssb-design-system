// IMISANZU back office, Gen 3: "Add beneficiary" (Figma 11537:302713), a long form put in a modal,
// written the way it was built before the design system. Deliberately faulty: a proof fixture for
// rssb. Do not copy. Seen in the inventory: dark scrim, close "x" in a grey circle, red required
// asterisks, a date typed as text, Title Case labels, the submit button disabled until complete.
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export default function AddBeneficiaryModal() {
  return (
    <div className="fixed inset-0 z-popover flex items-center justify-center bg-scrim">
      <div className="w-[560px] rounded-xl bg-surface p-24 shadow-float">
        <div className="mb-24 flex items-center justify-between">
          <h2 className="text-highlight-medium text-primary">Add Beneficiary</h2>
          <button aria-label="Close" className="flex h-32 w-32 items-center justify-center rounded-full bg-muted">
            <Icon name="close" />
          </button>
        </div>
        <form className="flex flex-col gap-16">
          <label className="flex flex-col gap-4 text-caption-medium text-secondary">
            <span>
              Full Name 
            </span>
            <input type="text" className="rounded-md border border-soft px-12 py-12 focus:outline-none focus-visible:focus-ring" />
          </label>
          <label className="flex flex-col gap-4 text-caption-medium text-secondary">
            <span>
              National ID 
            </span>
            <input type="text" maxLength={16} className="rounded-md border border-soft px-12 py-12 focus:outline-none focus-visible:focus-ring" />
          </label>
          <div className="grid grid-cols-3 gap-16">
            <label className="flex flex-col gap-4 text-caption-medium text-secondary">
              Date Of Birth
              <input type="text" placeholder="MM/DD/YYYY" className="rounded-md border border-soft px-12 py-12" />
            </label>
            <label className="flex flex-col gap-4 text-caption-medium text-secondary">
              Relationship
              <select className="rounded-md border border-soft px-12 py-12">
                <option>Spouse</option>
                <option>Child</option>
              </select>
            </label>
            <label className="flex flex-col gap-4 text-caption-medium text-secondary">
              Phone Number
              <input type="tel" className="rounded-md border border-soft px-12 py-12" />
            </label>
          </div>
          <label className="flex flex-col gap-4 text-caption-medium text-secondary">
            Bank Name
            <select className="rounded-md border border-soft px-12 py-12">
              <option>Bank of Kigali</option>
            </select>
          </label>
          <label className="flex flex-col gap-4 text-caption-medium text-secondary">
            Account Number
            <input type="text" className="rounded-md border border-soft px-12 py-12" />
          </label>
          <div className="mt-8 flex justify-end gap-12">
            <Button variant="destructive" type="button">Cancel</Button>
            <Button type="submit" disabled>SUBMIT</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
