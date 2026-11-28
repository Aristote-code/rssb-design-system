# Description list: intentional differences

- **Value not bold.** IMISANZU draws values bold over light labels; Untitled sets the value in regular weight and the label in medium. Canonical wins: content-regular value, caption-medium label (the same pair as a form field and its answer).
- **Three layouts, not four.** IMISANZU's "tiled boxes" (11881:20392) are a stacked list inside a subtle Card; its right-aligned key/value rows on grey are the inline layout inside a subtle Card.
- **Horizontal dividers only from lg.** Below lg the pairs wrap into 2 columns (1 below sm) without vertical dividers, as dividers cannot follow a wrapping row reliably.
- **Copy Button is 36 square** (Button sm) though it sits on a 24 line: -my-8 keeps the row 24 tall, the hover fill reaches 6 above and below.
- **Amounts and dates formatted by the component** (RWF 694,842; 20 Jun 2026; Kigali time zone) so every screen writes them the same; IMISANZU mixes "394,654 frw", "104,226 RWF" and "RWF 694,842".
