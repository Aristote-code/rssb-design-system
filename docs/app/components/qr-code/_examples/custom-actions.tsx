import { Button } from "@/registry/ui/button";
import { QrCode } from "@/registry/ui/qr-code";

/* Your own Buttons in place of Copy and Download. */
export function CustomActions() {
  return (
    <QrCode
      label="Member card"
      value="10467015E"
      actions={
        <>
          <Button size="sm" variant="outline" leadingIcon="export">
            Share
          </Button>
          <Button size="sm" variant="outline" leadingIcon="printer">
            Print card
          </Button>
        </>
      }
    />
  );
}
