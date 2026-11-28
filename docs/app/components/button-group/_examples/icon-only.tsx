import { ButtonGroup, ButtonGroupItem } from "@/registry/ui/button-group";
import { Icon } from "@/registry/ui/icon";

export function IconOnly() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-16">
      <ButtonGroup aria-label="Pages">
        <ButtonGroupItem iconOnly aria-label="Previous page">
          <Icon name="chevron-left" />
        </ButtonGroupItem>
        <ButtonGroupItem iconOnly aria-label="Next page">
          <Icon name="chevron-right" />
        </ButtonGroupItem>
      </ButtonGroup>
      <ButtonGroup aria-label="Zoom">
        <ButtonGroupItem iconOnly aria-label="Zoom out">
          <Icon name="minus" />
        </ButtonGroupItem>
        <ButtonGroupItem iconOnly aria-label="Zoom in">
          <Icon name="add" />
        </ButtonGroupItem>
      </ButtonGroup>
    </div>
  );
}
