// RSSB service icons (ICONS-NEEDED.md, section 1): 19 drawings, to RULES.md. Imported by build.mjs.
// Layers and helpers as in build.mjs: back = structure, front = meaning; s = stays a line in the
// filled styles, f = a filled shape, k = a line cut out of the back shape in bold.
const dot = (x, y) => `<path d="M${x} ${y}h.01"/>`;
const s = (d, solid = "solid") => ({ t: "s", d, solid });
const f = (d, solid = "solid") => ({ t: "f", d, solid });
const k = (d) => ({ t: "s", d, solid: "knock" });
const hole = (d) => ({ t: "f", d, solid: "knock" });

/** Words for each icon: what it is used for (RULES.md 3.3). */
export const SERVICE_USES = {
  pension: "A pension: a payment that comes every month",
  "old-age": "Old age pension; a pensioner",
  survivor: "Survivor's benefit: the family a member leaves",
  maternity: "Maternity leave benefit",
  "occupational-hazard": "Occupational hazards: injury or illness from work",
  "community-health": "Community-based health insurance",
  "long-term-saving": "Long-term saving (Ejo Heza)",
  "life-certificate": "Life certificate (proof of life)",
  declaration: "An employer's monthly declaration",
  contribution: "A contribution paid in",
  payout: "A benefit paid out",
  claim: "A claim for a benefit",
  appointment: "An appointment or a booked date",
  "medical-board": "Medical board assessment",
  employer: "An employer; a company",
  employee: "An employee; a staff badge",
  dependant: "A dependant; a person under a member's cover",
  hospital: "A hospital or health facility",
  pharmacy: "A pharmacy; medicine",
};

const page = `<rect x="5" y="2.5" width="14" height="19" rx="3"/>`;
const coinMark = (x, y) => `<path d="M${x} ${y}v2.5"/>`;

export const SERVICES = {
  // A calendar with a coin: money that comes every month.
  pension: {
    back: { line: [`<rect x="3.5" y="4.5" width="17" height="16.5" rx="3"/>`], mass: [f(`<rect x="3.5" y="4.5" width="17" height="16.5" rx="3"/>`)] },
    front: {
      line: [`<path d="M8 2.5v4"/>`, `<path d="M16 2.5v4"/>`, `<path d="M3.5 10h17"/>`, `<circle cx="12" cy="15.25" r="2.75"/>`, dot(12, 15.25)],
      mass: [s(`<path d="M8 2.5v4"/>`, "gap"), s(`<path d="M16 2.5v4"/>`, "gap"), k(`<path d="M3.5 10h17"/>`), k(`<circle cx="12" cy="15.25" r="2.75"/>`), k(dot(12, 15.25))],
    },
    light: [`<path d="M3.5 10h17"/>`, dot(12, 15.25)],
    small: {
      front: {
        line: [`<path d="M8 2.5v4"/>`, `<path d="M16 2.5v4"/>`, `<path d="M3.5 10h17"/>`, `<circle cx="12" cy="15.25" r="2.5"/>`],
        mass: [s(`<path d="M8 2.5v4"/>`, "gap"), s(`<path d="M16 2.5v4"/>`, "gap"), k(`<path d="M3.5 10h17"/>`), hole(`<circle cx="12" cy="15.25" r="2.5"/>`)],
      },
      light: [`<path d="M3.5 10h17"/>`],
    },
  },
  // An elder: head and shoulders, with a walking stick.
  "old-age": {
    back: { line: [`<path d="M17.5 20.5v-8a1.75 1.75 0 0 1 3.5 0"/>`] },
    front: {
      line: [`<circle cx="9" cy="6.5" r="2.75"/>`, `<path d="M3.5 20.5V19a5.5 5.5 0 0 1 11 0v1.5"/>`],
      mass: [f(`<circle cx="9" cy="6.5" r="2.75"/>`), f(`<path d="M3.5 20.5V19a5.5 5.5 0 0 1 11 0v1.5Z"/>`)],
    },
  },
  // An adult and a child, side by side.
  survivor: {
    back: { line: [`<circle cx="7.25" cy="6.75" r="2.75"/>`, `<path d="M2.5 20.5v-1.5a4.75 4.75 0 0 1 9.5 0v1.5"/>`], mass: [f(`<circle cx="7.25" cy="6.75" r="2.75"/>`), f(`<path d="M2.5 20.5v-1.5a4.75 4.75 0 0 1 9.5 0v1.5Z"/>`)] },
    front: { line: [`<circle cx="17.75" cy="11.75" r="2"/>`, `<path d="M14.5 20.5v-.75a3.25 3.25 0 0 1 6.5 0v.75"/>`], mass: [f(`<circle cx="17.75" cy="11.75" r="2"/>`), f(`<path d="M14.5 20.5v-.75a3.25 3.25 0 0 1 6.5 0v.75Z"/>`)] },
    light: [`<path d="M2.5 20.5v-1.5a4.75 4.75 0 0 1 9.5 0v1.5"/>`, `<path d="M14.5 20.5v-.75a3.25 3.25 0 0 1 6.5 0v.75"/>`],
  },
  // A mother holding her baby.
  maternity: {
    back: { line: [`<path d="M5 21v-2a7 7 0 0 1 14 0v2"/>`], mass: [f(`<path d="M5 21v-2a7 7 0 0 1 14 0v2Z"/>`)] },
    front: {
      line: [`<circle cx="12" cy="5.75" r="3"/>`, `<circle cx="12" cy="17" r="2"/>`],
      mass: [f(`<circle cx="12" cy="5.75" r="3"/>`), f(`<circle cx="12" cy="17" r="2"/>`, "gap")],
    },
    light: [`<circle cx="12" cy="17" r="2"/>`],
  },
  // A hard hat: a ribbed dome on a brim.
  "occupational-hazard": {
    back: { line: [`<path d="M5.5 16v-4.5a6.5 6.5 0 0 1 13 0V16"/>`], mass: [f(`<path d="M5.5 16v-4.5a6.5 6.5 0 0 1 13 0V16Z"/>`)] },
    front: {
      line: [`<path d="M3 16h18v.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V16Z"/>`, `<path d="M10 8.5v4"/>`, `<path d="M14 8.5v4"/>`],
      mass: [f(`<path d="M3 16h18v.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V16Z"/>`, "gap"), k(`<path d="M10 8.5v4"/>`), k(`<path d="M14 8.5v4"/>`)],
    },
    light: [`<path d="M10 8.5v4"/>`, `<path d="M14 8.5v4"/>`],
    small: { front: { line: [`<path d="M3 16h18v.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V16Z"/>`], mass: [f(`<path d="M3 16h18v.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V16Z"/>`, "gap")] }, light: "none" },
  },
  // A house with a medical cross.
  "community-health": {
    back: { line: [`<path d="m4 10.5 8-7 8 7V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8.5Z"/>`], mass: [f(`<path d="m4 10.5 8-7 8 7V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8.5Z"/>`)] },
    front: { line: [`<path d="M12 11v6"/>`, `<path d="M9 14h6"/>`], mass: [k(`<path d="M12 11v6"/>`), k(`<path d="M9 14h6"/>`)] },
  },
  // A seedling.
  "long-term-saving": {
    back: { line: [`<path d="M6.5 21.5h11"/>`] },
    front: {
      line: [`<path d="M12 21.5V12"/>`, `<path d="M12 15c-5.5 0-8-3-8-7.5 5.5 0 8 3 8 7.5Z"/>`, `<path d="M12 12c0-4.5 2.5-7.5 8-7.5 0 4.5-2.5 7.5-8 7.5Z"/>`],
      mass: [s(`<path d="M12 21.5V12"/>`), f(`<path d="M12 15c-5.5 0-8-3-8-7.5 5.5 0 8 3 8 7.5Z"/>`), f(`<path d="M12 12c0-4.5 2.5-7.5 8-7.5 0 4.5-2.5 7.5-8 7.5Z"/>`)],
    },
  },
  // A page with a heart and a signing line.
  "life-certificate": {
    back: { line: [page], mass: [f(page)] },
    front: {
      line: [`<path d="M12 13.75 8.75 10.5A2 2 0 0 1 12 8.25a2 2 0 0 1 3.25 2.25L12 13.75Z"/>`, `<path d="M9 17.5h6"/>`],
      mass: [hole(`<path d="M12 13.75 8.75 10.5A2 2 0 0 1 12 8.25a2 2 0 0 1 3.25 2.25L12 13.75Z"/>`), k(`<path d="M9 17.5h6"/>`)],
    },
    light: [`<path d="M9 17.5h6"/>`],
  },
  // A form: a page of rows to fill.
  declaration: {
    small: { front: { line: [dot(8.75, 9), `<path d="M11.75 9h3.5"/>`, dot(8.75, 15), `<path d="M11.75 15h3.5"/>`], mass: [k(dot(8.75, 9)), k(`<path d="M11.75 9h3.5"/>`), k(dot(8.75, 15)), k(`<path d="M11.75 15h3.5"/>`)] } },
    back: { line: [page], mass: [f(page)] },
    front: {
      line: [dot(8.75, 8), `<path d="M11.75 8h3.5"/>`, dot(8.75, 12), `<path d="M11.75 12h3.5"/>`, dot(8.75, 16), `<path d="M11.75 16h3.5"/>`],
      mass: [k(dot(8.75, 8)), k(`<path d="M11.75 8h3.5"/>`), k(dot(8.75, 12)), k(`<path d="M11.75 12h3.5"/>`), k(dot(8.75, 16)), k(`<path d="M11.75 16h3.5"/>`)],
    },
  },
  // A coin dropping into an open box.
  contribution: {
    back: { line: [`<path d="M4 13v5a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-5"/>`] },
    front: { line: [`<circle cx="12" cy="8.5" r="3.5"/>`, coinMark(12, 7.25), `<path d="M9 17h6"/>`], mass: [f(`<circle cx="12" cy="8.5" r="3.5"/>`), s(`<path d="M9 17h6"/>`)] },
    light: [`<path d="M9 17h6"/>`, coinMark(12, 7.25)],
  },
  // Cash coming out: a banknote and an arrow down.
  payout: {
    back: { line: [`<rect x="3" y="4" width="18" height="9" rx="2.5"/>`], mass: [f(`<rect x="3" y="4" width="18" height="9" rx="2.5"/>`)] },
    front: {
      line: [`<circle cx="12" cy="8.5" r="2"/>`, `<path d="M12 16v5.25"/>`, `<path d="m9.5 18.75 2.5 2.5 2.5-2.5"/>`],
      mass: [hole(`<circle cx="12" cy="8.5" r="2"/>`), s(`<path d="M12 16v5.25"/>`), s(`<path d="m9.5 18.75 2.5 2.5 2.5-2.5"/>`)],
    },
    light: [`<circle cx="12" cy="8.5" r="2"/>`],
  },
  // A paper and a coin: a request for money.
  claim: {
    back: { line: [`<path d="M15.5 10.5v-5a3 3 0 0 0-3-3h-6a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3H11"/>`], mass: [f(`<rect x="3.5" y="2.5" width="12" height="16" rx="3"/>`)] },
    front: {
      line: [`<path d="M7 7.5h5"/>`, `<path d="M7 11h3"/>`, `<circle cx="17" cy="17" r="3.5"/>`, coinMark(17, 15.75)],
      mass: [k(`<path d="M7 7.5h5"/>`), k(`<path d="M7 11h3"/>`), f(`<circle cx="17" cy="17" r="3.5"/>`, "gap")],
    },
    light: [`<path d="M7 7.5h5"/>`, `<path d="M7 11h3"/>`, coinMark(17, 15.75)],
  },
  // A calendar with a tick.
  appointment: {
    back: { line: [`<rect x="3.5" y="4.5" width="17" height="16.5" rx="3"/>`], mass: [f(`<rect x="3.5" y="4.5" width="17" height="16.5" rx="3"/>`)] },
    front: {
      line: [`<path d="M8 2.5v4"/>`, `<path d="M16 2.5v4"/>`, `<path d="M3.5 10h17"/>`, `<path d="m9 15.25 2.25 2.25 4.25-4.5"/>`],
      mass: [s(`<path d="M8 2.5v4"/>`, "gap"), s(`<path d="M16 2.5v4"/>`, "gap"), k(`<path d="M3.5 10h17"/>`), k(`<path d="m9 15.25 2.25 2.25 4.25-4.5"/>`)],
    },
    light: [`<path d="M3.5 10h17"/>`],
  },
  // A clipboard with a medical cross.
  "medical-board": {
    back: { line: [`<path d="M9 4.25H7a3 3 0 0 0-3 3V18.5a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7.25a3 3 0 0 0-3-3h-2"/>`], mass: [f(`<rect x="4" y="4.25" width="16" height="17.25" rx="3"/>`)] },
    front: {
      line: [`<rect x="9" y="2.5" width="6" height="3.5" rx="1.5"/>`, `<path d="M12 10.5v6"/>`, `<path d="M9 13.5h6"/>`],
      mass: [f(`<rect x="9" y="2.5" width="6" height="3.5" rx="1.5"/>`, "gap"), k(`<path d="M12 10.5v6"/>`), k(`<path d="M9 13.5h6"/>`)],
    },
    light: [`<path d="M12 10.5v6"/>`, `<path d="M9 13.5h6"/>`],
  },
  // An office building.
  employer: {
    small: { front: { line: [`<path d="M3 21h18"/>`, dot(9.5, 9), dot(14.5, 9), `<path d="M10.5 21v-5h3v5"/>`], mass: [s(`<path d="M3 21h18"/>`), k(dot(9.5, 9)), k(dot(14.5, 9)), k(`<path d="M10.5 21v-5h3v5"/>`)] }, light: [dot(9.5, 9), dot(14.5, 9)] },
    back: { line: [`<path d="M5.5 21V6a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v15"/>`], mass: [f(`<path d="M5.5 21V6a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v15Z"/>`)] },
    front: {
      line: [`<path d="M3 21h18"/>`, dot(9.5, 8), dot(14.5, 8), dot(9.5, 12), dot(14.5, 12), `<path d="M10.5 21v-4h3v4"/>`],
      mass: [s(`<path d="M3 21h18"/>`), k(dot(9.5, 8)), k(dot(14.5, 8)), k(dot(9.5, 12)), k(dot(14.5, 12)), k(`<path d="M10.5 21v-4h3v4"/>`)],
    },
    light: [dot(9.5, 8), dot(14.5, 8), dot(9.5, 12), dot(14.5, 12)],
  },
  // A staff badge.
  employee: {
    back: { line: [`<rect x="5.5" y="6.5" width="13" height="15" rx="3"/>`], mass: [f(`<rect x="5.5" y="6.5" width="13" height="15" rx="3"/>`)] },
    front: {
      line: [`<path d="M10 6.5v-2a2 2 0 0 1 4 0v2"/>`, `<circle cx="12" cy="12" r="1.75"/>`, `<path d="M8.75 18a3.25 3.25 0 0 1 6.5 0"/>`],
      mass: [s(`<path d="M10 6.5v-2a2 2 0 0 1 4 0v2"/>`), hole(`<circle cx="12" cy="12" r="1.75"/>`), k(`<path d="M8.75 18a3.25 3.25 0 0 1 6.5 0"/>`)],
    },
    light: [`<path d="M8.75 18a3.25 3.25 0 0 1 6.5 0"/>`],
  },
  // A child under a sheltering arc.
  dependant: {
    back: { line: [`<path d="M4 12a8 8 0 0 1 16 0"/>`] },
    front: { line: [`<circle cx="12" cy="10.75" r="2"/>`, `<path d="M8 20.5v-.75a4 4 0 0 1 8 0v.75"/>`], mass: [f(`<circle cx="12" cy="10.75" r="2"/>`), f(`<path d="M8 20.5v-.75a4 4 0 0 1 8 0v.75Z"/>`)] },
  },
  // A building with a medical cross.
  hospital: {
    back: { line: [`<path d="M4.5 21V8.5a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3V21"/>`], mass: [f(`<path d="M4.5 21V8.5a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3V21Z"/>`)] },
    front: {
      line: [`<path d="M2.75 21h18.5"/>`, `<path d="M12 9v5"/>`, `<path d="M9.5 11.5h5"/>`, `<path d="M10.25 21v-3.5h3.5V21"/>`],
      mass: [s(`<path d="M2.75 21h18.5"/>`), k(`<path d="M12 9v5"/>`), k(`<path d="M9.5 11.5h5"/>`), k(`<path d="M10.25 21v-3.5h3.5V21"/>`)],
    },
    light: [`<path d="M10.25 21v-3.5h3.5V21"/>`],
  },
  // A capsule.
  pharmacy: {
    back: { line: [`<rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)"/>`], mass: [f(`<rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)"/>`)] },
    front: {
      line: [`<path d="M12 8v8" transform="rotate(-45 12 12)"/>`],
      mass: [f(`<path d="M12 8h5.5a4 4 0 0 1 0 8H12Z" transform="rotate(-45 12 12)"/>`, "gap")],
    },
  },
};
