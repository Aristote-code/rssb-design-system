/* Rwanda's provinces and their districts, in the order people expect: alphabetical, as
   Rwanda's own lists give them. In a product these come from the service's reference data. */
export const PROVINCES = [
  { value: "kigali", label: "City of Kigali" },
  { value: "eastern", label: "Eastern Province" },
  { value: "northern", label: "Northern Province" },
  { value: "southern", label: "Southern Province" },
  { value: "western", label: "Western Province" },
] as const;

export type Province = (typeof PROVINCES)[number]["value"];

export const DISTRICTS_BY_PROVINCE: Record<Province, string[]> = {
  kigali: ["Gasabo", "Kicukiro", "Nyarugenge"],
  eastern: ["Bugesera", "Gatsibo", "Kayonza", "Kirehe", "Ngoma", "Nyagatare", "Rwamagana"],
  northern: ["Burera", "Gakenke", "Gicumbi", "Musanze", "Rulindo"],
  southern: ["Gisagara", "Huye", "Kamonyi", "Muhanga", "Nyamagabe", "Nyanza", "Nyaruguru", "Ruhango"],
  western: ["Karongi", "Ngororero", "Nyabihu", "Nyamasheke", "Rubavu", "Rusizi", "Rutsiro"],
};

/* All 30 districts, alphabetical: a long neutral list. */
export const DISTRICTS = Object.values(DISTRICTS_BY_PROVINCE).flat().sort((a, b) => a.localeCompare(b));
