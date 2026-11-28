import { QrCode } from "@/registry/ui/qr-code";

/* A printed card gets worn: H recovers about 30% of the code, at the cost of more modules. */
export function ErrorCorrection() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-32">
      <QrCode size="sm" errorCorrection="L" label="Level L" value="https://rssb.rw/c/10467015E" copyable={false} />
      <QrCode size="sm" errorCorrection="M" label="Level M (default)" value="https://rssb.rw/c/10467015E" copyable={false} />
      <QrCode size="sm" errorCorrection="H" label="Level H" value="https://rssb.rw/c/10467015E" copyable={false} />
    </div>
  );
}
