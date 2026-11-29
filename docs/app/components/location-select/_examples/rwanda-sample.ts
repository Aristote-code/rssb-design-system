import type { LocationNode } from "@/registry/ui/location-select";

/* SAMPLE DATA, not reference data. All five provinces and all 30 districts, but sectors only for
   Gasabo, Nyarugenge, Kicukiro, Musanze and Huye, cells only for a few sectors and villages only
   for a few cells, so the examples stay short. A product loads the full list (416 sectors, 2,148
   cells, 14,837 villages) from the service's reference data, never from this file. */

const leaf = (names: string[]): LocationNode[] => names.map((n) => ({ value: n.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name: n }));
const place = (name: string, children?: LocationNode[]): LocationNode => ({ value: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, children });

const KIMIRONKO = [
  place("Bibare", leaf(["Abatuje", "Amariza", "Imanzi", "Imena", "Ingenzi", "Intashyo"])),
  place("Kibagabaga", leaf(["Akintwari", "Buranga", "Gasharu", "Kibagabaga", "Rindiro"])),
  place("Nyagatovu", leaf(["Ibuhoro", "Isangano", "Ubumwe", "Umucyo"])),
];
const NYAMIRAMBO = [place("Cyivugiza", leaf(["Gasharu", "Ituze", "Mpazi"])), place("Mumena", leaf(["Akabahizi", "Rwampara"])), place("Rugarama"), place("Rwarutabura")];
const MUHOZA = [place("Cyabararika", leaf(["Bukane", "Kungo"])), place("Kigombe"), place("Mpenge"), place("Ruhengeri", leaf(["Kabaya", "Rukoro"]))];

export const RWANDA_SAMPLE: LocationNode[] = [
  {
    value: "kigali",
    name: { en: "City of Kigali", rw: "Umujyi wa Kigali", fr: "Ville de Kigali" },
    children: [
      place("Gasabo", [
        ...["Bumbogo", "Gatsata", "Gikomero", "Gisozi", "Jabana", "Jali", "Kacyiru", "Kimihurura"].map((s) => place(s)),
        place("Kimironko", KIMIRONKO),
        ...["Kinyinya", "Ndera", "Nduba", "Remera", "Rusororo", "Rutunga"].map((s) => place(s)),
      ]),
      place("Kicukiro", leaf(["Gahanga", "Gatenga", "Gikondo", "Kagarama", "Kanombe", "Kicukiro", "Kigarama", "Masaka", "Niboye", "Nyarugunga"])),
      place("Nyarugenge", [
        ...["Gitega", "Kanyinya", "Kigali", "Kimisagara", "Mageragere", "Muhima", "Nyakabanda"].map((s) => place(s)),
        place("Nyamirambo", NYAMIRAMBO),
        ...["Nyarugenge", "Rwezamenyo"].map((s) => place(s)),
      ]),
    ],
  },
  {
    value: "eastern",
    name: { en: "Eastern Province", rw: "Intara y'Iburasirazuba", fr: "Province de l'Est" },
    children: leaf(["Bugesera", "Gatsibo", "Kayonza", "Kirehe", "Ngoma", "Nyagatare", "Rwamagana"]),
  },
  {
    value: "northern",
    name: { en: "Northern Province", rw: "Intara y'Amajyaruguru", fr: "Province du Nord" },
    children: [
      ...leaf(["Burera", "Gakenke", "Gicumbi"]),
      place("Musanze", [...["Busogo", "Cyuve", "Gacaca", "Gashaki", "Gataraga", "Kimonyi", "Kinigi"].map((s) => place(s)), place("Muhoza", MUHOZA), ...["Muko", "Musanze", "Nkotsi", "Nyange", "Remera", "Rwaza", "Shingiro"].map((s) => place(s))]),
      ...leaf(["Rulindo"]),
    ],
  },
  {
    value: "southern",
    name: { en: "Southern Province", rw: "Intara y'Amajyepfo", fr: "Province du Sud" },
    children: [
      ...leaf(["Gisagara"]),
      place("Huye", leaf(["Gishamvu", "Huye", "Karama", "Kigoma", "Kinazi", "Maraba", "Mbazi", "Mukura", "Ngoma", "Ruhashya", "Rusatira", "Rwaniro", "Simbi", "Tumba"])),
      ...leaf(["Kamonyi", "Muhanga", "Nyamagabe", "Nyanza", "Nyaruguru", "Ruhango"]),
    ],
  },
  {
    value: "western",
    name: { en: "Western Province", rw: "Intara y'Iburengerazuba", fr: "Province de l'Ouest" },
    children: leaf(["Karongi", "Ngororero", "Nyabihu", "Nyamasheke", "Rubavu", "Rusizi", "Rutsiro"]),
  },
];
