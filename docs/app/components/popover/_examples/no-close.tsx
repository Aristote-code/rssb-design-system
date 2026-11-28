import { Button } from "@/registry/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";

export function ConfirmRemove() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="ghost" size="sm">
          Remove Uwase Aline
        </Button>
      </PopoverTrigger>
      <PopoverContent
        title="Remove Uwase Aline?"
        description="She will no longer be covered from next month."
        showClose={false}
        footer={
          <>
            <PopoverClose>
              <Button variant="outline" size="sm">
                Keep
              </Button>
            </PopoverClose>
            <PopoverClose>
              <Button variant="destructive" size="sm">
                Remove
              </Button>
            </PopoverClose>
          </>
        }
      />
    </Popover>
  );
}
