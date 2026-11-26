/* Banks that pay RSSB pensions, grouped as the National Bank of Rwanda lists them. In a product
   these come from the service's reference data. */
export const BANK_GROUPS = [
  {
    label: "Commercial banks",
    banks: [
      { value: "access", label: "Access Bank Rwanda" },
      { value: "bk", label: "Bank of Kigali" },
      { value: "bpr", label: "BPR Bank Rwanda" },
      { value: "ecobank", label: "Ecobank Rwanda" },
      { value: "equity", label: "Equity Bank Rwanda" },
      { value: "gtbank", label: "GT Bank Rwanda" },
      { value: "im", label: "I&M Bank Rwanda" },
      { value: "ncba", label: "NCBA Bank Rwanda" },
    ],
  },
  {
    label: "Microfinance banks",
    banks: [
      { value: "unguka", label: "Unguka Bank" },
      { value: "urwego", label: "Urwego Bank" },
    ],
  },
  {
    label: "Cooperative banks",
    banks: [{ value: "zigama", label: "Zigama CSS" }],
  },
] as const;
