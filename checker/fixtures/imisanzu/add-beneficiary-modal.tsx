// IMISANZU back office, Gen 3: "Add beneficiary" (Figma 11537:302713), a long form put in a modal,
// written the way it was built before the design system. Deliberately faulty: a proof fixture for
// rssb. Do not copy. Seen in the inventory: dark scrim, close "x" in a grey circle, red required
// asterisks, a date typed as text, Title Case labels, the submit button disabled until complete.
import { X } from "lucide-react";

export default function AddBeneficiaryModal() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-[560px] rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Add Beneficiary</h2>
          <button aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
            <X size={16} />
          </button>
        </div>
        <form className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
            <span>
              Full Name <span className="text-red-500">*</span>
            </span>
            <input type="text" className="rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none" />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
            <span>
              National ID <span className="text-red-500">*</span>
            </span>
            <input type="text" maxLength={16} className="rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none" />
          </label>
          <div className="grid grid-cols-3 gap-4">
            <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
              Date Of Birth
              <input type="text" placeholder="MM/DD/YYYY" className="rounded-lg border border-gray-300 px-3 py-2.5" />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
              Relationship
              <select className="rounded-lg border border-gray-300 px-3 py-2.5">
                <option>Spouse</option>
                <option>Child</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
              Phone Number
              <input type="tel" className="rounded-lg border border-gray-300 px-3 py-2.5" />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
            Bank Name
            <select className="rounded-lg border border-gray-300 px-3 py-2.5">
              <option>Bank of Kigali</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
            Account Number
            <input type="text" className="rounded-lg border border-gray-300 px-3 py-2.5" />
          </label>
          <div className="mt-2 flex justify-end gap-3">
            <button type="button" className="rounded-lg bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white">Cancel</button>
            <button type="submit" disabled className="rounded-lg bg-[#3F35D6] px-4 py-2.5 text-sm font-semibold text-white opacity-50">SUBMIT</button>
          </div>
        </form>
      </div>
    </div>
  );
}
