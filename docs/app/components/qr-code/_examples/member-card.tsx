import { Avatar } from "@/registry/ui/avatar";
import { Card } from "@/registry/ui/card";
import { QrCode } from "@/registry/ui/qr-code";

/* Member: the medical insurance card in the app, shown at the facility. */
export function MemberCard() {
  return (
    <Card className="flex flex-col items-center gap-24">
      <div className="flex items-center gap-12 self-stretch">
        <Avatar size="lg" name="Uwase Diane" decorative />
        <div className="flex flex-col">
          <h3 className="m-0 text-content-bold text-primary">Uwase Diane</h3>
          <p className="m-0 text-caption-regular text-secondary">Medical insurance, covered until 31 December 2026</p>
        </div>
      </div>
      <QrCode size="lg" errorCorrection="Q" label="RSSB number" value="10467015E" description="The reception scans this code to check your cover." />
    </Card>
  );
}
