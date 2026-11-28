import type { TreeItem } from "@/registry/ui/tree-view";

/* Rwanda's administrative areas, province to cell (a sample: every province and district, the
   sectors of Kigali City, the cells of two sectors). A product loads these from its own API. */
const cells = (sector: string, names: string[]): TreeItem[] => names.map((n) => ({ id: `${sector}/${n}`, label: n }));
const sectors = (district: string, names: string[], withCells: Record<string, string[]> = {}): TreeItem[] =>
  names.map((n) => {
    const id = `${district}/${n}`;
    return withCells[n] ? { id, label: n, children: cells(id, withCells[n]) } : { id, label: n };
  });
const districts = (province: string, names: string[]): TreeItem[] => names.map((n) => ({ id: `${province}/${n}`, label: n }));

export const rwandaAreas: TreeItem[] = [
  {
    id: "kigali",
    label: "Kigali City",
    description: "3 districts",
    icon: "location",
    children: [
      {
        id: "kigali/gasabo",
        label: "Gasabo",
        children: sectors("kigali/gasabo", ["Bumbogo", "Gatsata", "Gikomero", "Gisozi", "Jabana", "Jali", "Kacyiru", "Kimihurura", "Kimironko", "Kinyinya", "Ndera", "Nduba", "Remera", "Rusororo", "Rutunga"], {
          Kacyiru: ["Kamatamu", "Kamutwa", "Kibaza"],
          Kimironko: ["Bibare", "Kibagabaga", "Nyagatovu"],
        }),
      },
      { id: "kigali/kicukiro", label: "Kicukiro", children: sectors("kigali/kicukiro", ["Gahanga", "Gatenga", "Gikondo", "Kagarama", "Kanombe", "Kicukiro", "Kigarama", "Masaka", "Niboye", "Nyarugunga"]) },
      { id: "kigali/nyarugenge", label: "Nyarugenge", children: sectors("kigali/nyarugenge", ["Gitega", "Kanyinya", "Kigali", "Kimisagara", "Mageragere", "Muhima", "Nyakabanda", "Nyamirambo", "Nyarugenge", "Rwezamenyo"]) },
    ],
  },
  { id: "north", label: "Northern Province", description: "5 districts", icon: "location", children: districts("north", ["Burera", "Gakenke", "Gicumbi", "Musanze", "Rulindo"]) },
  { id: "south", label: "Southern Province", description: "8 districts", icon: "location", children: districts("south", ["Gisagara", "Huye", "Kamonyi", "Muhanga", "Nyamagabe", "Nyanza", "Nyaruguru", "Ruhango"]) },
  { id: "east", label: "Eastern Province", description: "7 districts", icon: "location", children: districts("east", ["Bugesera", "Gatsibo", "Kayonza", "Kirehe", "Ngoma", "Nyagatare", "Rwamagana"]) },
  { id: "west", label: "Western Province", description: "7 districts", icon: "location", children: districts("west", ["Karongi", "Ngororero", "Nyabihu", "Nyamasheke", "Rubavu", "Rusizi", "Rutsiro"]) },
];
