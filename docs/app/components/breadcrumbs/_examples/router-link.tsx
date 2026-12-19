import NextLink from "next/link";
import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function RouterLinkTrail() {
  return (
    <Breadcrumbs text={{ navigation: "Dependants breadcrumb" }}>
      <BreadcrumbItem asChild>
        <NextLink href="#members">Members</NextLink>
      </BreadcrumbItem>
      <BreadcrumbItem asChild>
        <NextLink href="#members/1199780012345678">Mukamana Josiane</NextLink>
      </BreadcrumbItem>
      <BreadcrumbItem>Dependants</BreadcrumbItem>
    </Breadcrumbs>
  );
}
