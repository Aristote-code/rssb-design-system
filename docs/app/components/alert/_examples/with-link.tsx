import { Alert } from "@/registry/ui/alert";

export function BankDetailsLink() {
  return (
    <Alert variant="warning" title="Bank account not verified">
      Pension payments are on hold until it is.{" "}
      <a href="#bank-details" className="text-link underline hover:text-link-hover focus-visible:focus-ring">
        Verify your bank account
      </a>
    </Alert>
  );
}
