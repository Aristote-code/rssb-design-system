// IMISANZU back office, Gen 3: "Add beneficiary" (Figma 11537:302713), a long form put in a modal,
// written the way it was built before the design system. Deliberately faulty: a proof fixture for
// rssb. Do not copy. Seen in the inventory: dark scrim, close "x" in a grey circle, red required
// asterisks, a date typed as text, Title Case labels, the submit button disabled until complete.
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export default function AddBeneficiaryModal() {
  return (
    <div className="fixed inset-0 z-popover flex items-center justify-center bg-black/50">
      <div className="w-[560px] rounded-xl bg-white p-24 shadow-2xl">
        <div className="mb-24 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Add Beneficiary</h2>
          <button aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
            <Icon name="close" />
          </button>
        </div>
        <form className="flex flex-col gap-4">
          <label className="flex flex-col gap-4 text-sm font-medium text-gray-700">
            <span>
              Full Name 
            </span>
            <input type="text" className="rounded-lg border border-soft px-12 py-8 focus:outline-none focus-visible:focus-ring" />
          </label>
          <label className="flex flex-col gap-4 text-sm font-medium text-gray-700">
            <span>
              National ID 
            </span>
            <input type="text" maxLength={16} className="rounded-lg border border-soft px-12 py-8 focus:outline-none focus-visible:focus-ring" />
          </label>
          <div className="grid grid-cols-3 gap-4">
            <label className="flex flex-col gap-4 text-sm font-medium text-gray-700">
              Date Of Birth
              <input type="text" placeholder="MM/DD/YYYY" className="rounded-lg border border-soft px-12 py-8" />
            </label>
            <label className="flex flex-col gap-4 text-sm font-medium text-gray-700">
              Relationship
              <select className="rounded-lg border border-soft px-12 py-8">
                <option>Spouse</option>
                <option>Child</option>
              </select>
            </label>
            <label className="flex flex-col gap-4 text-sm font-medium text-gray-700">
              Phone Number
              <input type="tel" className="rounded-lg border border-soft px-12 py-8" />
            </label>
          </div>
          <label className="flex flex-col gap-4 text-sm font-medium text-gray-700">
            Bank Name
            <select className="rounded-lg border border-soft px-12 py-8">
              <option>Bank of Kigali</option>
            </select>
          </label>
          <label className="flex flex-col gap-4 text-sm font-medium text-gray-700">
            Account Number
            <input type="text" className="rounded-lg border border-soft px-12 py-8" />
          </label>
          <div className="mt-2 flex justify-end gap-12">
            <Button variant="destructive" type="button">Cancel</Button>
            <Button type="submit" disabled>SUBMIT</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
