import { Link } from "@/registry/ui/link";

export function InlineInCaption() {
  return (
    <p className="max-w-measure-narrow text-caption-regular text-secondary">
      Files up to 5 MB, in PDF, JPG or PNG. <Link href="#accepted-documents">Which documents are accepted</Link>
    </p>
  );
}
