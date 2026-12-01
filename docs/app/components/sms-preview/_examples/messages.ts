/* The five RSSB text messages the docs show, written to the rules: who it is from first, one job, the
   reference, the short code as the only number, no link but the official address, no personal detail
   beyond the first name. */
export const SMS = {
  paymentSent: "RSSB: Aline, we sent your pension of RWF 694,842 to your Bank of Kigali account on 28 Nov. Ref PY2611B207. Questions? Call 4044 free.",
  applicationReceived: "RSSB: Aline, we received your pension application PA2502A014. We will reply within 30 working days. Follow it on www.rssb.rw or call 4044.",
  documentMissing: "RSSB: Aline, your maternity leave claim ML2611A118 needs your child's birth certificate. Add it by 15 Dec on www.rssb.rw or at any RSSB branch.",
  oneTimeCode: "RSSB: 482193 is your sign-in code. It works for 10 minutes. Never share it: RSSB will never ask for it.",
  survivorNotice: "RSSB: We are very sorry for the loss of Julie Ineza. Her pension has been stopped and we will write to her dependants. For help, call 4044.",
} as const;

/* The first message in Kinyarwanda and French. Plain, short sentences; a native speaker checks them before use. */
export const SMS_PAYMENT_RW = "RSSB: Aline, twohereje pansiyo yawe ya RWF 694,842 kuri konti yawe ya Bank of Kigali ku wa 28 Ugushyingo. Ref PY2611B207. Ikibazo? Hamagara 4044 ku buntu.";
export const SMS_PAYMENT_FR = "RSSB : Aline, nous avons versé votre pension de RWF 694,842 sur votre compte Bank of Kigali le 28 nov. Réf. PY2611B207. Des questions ? Appelez le 4044, gratuit.";
