import { Tooltip } from "@/registry/ui/tooltip";

export function AbbreviationLink() {
  return (
    <p className="text-content-regular text-primary">
      Contributions go to the{" "}
      <Tooltip content="Community-Based Health Insurance">
        <a href="#cbhi" className="text-link underline hover:text-link-hover focus-visible:focus-ring">
          CBHI
        </a>
      </Tooltip>{" "}
      scheme.
    </p>
  );
}
