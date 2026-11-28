/* Districts of Rwanda and the sectors inside them. A sample of 13 of the 30 districts with all of
   their sectors, so the example stays short; in a product the 30 districts and 416 sectors come
   from the service's reference data, the sectors loaded for the district chosen. */
export const SECTORS_BY_DISTRICT: Record<string, string[]> = {
  Bugesera: ["Gashora", "Juru", "Kamabuye", "Mareba", "Mayange", "Musenyi", "Mwogo", "Ngeruka", "Ntarama", "Nyamata", "Nyarugenge", "Rilima", "Ruhuha", "Rweru", "Shyara"],
  Gasabo: ["Bumbogo", "Gatsata", "Gikomero", "Gisozi", "Jabana", "Jali", "Kacyiru", "Kimihurura", "Kimironko", "Kinyinya", "Ndera", "Nduba", "Remera", "Rusororo", "Rutunga"],
  Gicumbi: ["Bukure", "Bwisige", "Byumba", "Cyumba", "Gicumbi", "Kageyo", "Kaniga", "Manyagiro", "Miyove", "Mukarange", "Muko", "Mutete", "Nyamiyaga", "Nyankenke", "Rubaya", "Rukomo", "Rushaki", "Rutare", "Ruvune", "Rwamiko", "Shangasha"],
  Huye: ["Gishamvu", "Huye", "Karama", "Kigoma", "Kinazi", "Maraba", "Mbazi", "Mukura", "Ngoma", "Ruhashya", "Rusatira", "Rwaniro", "Simbi", "Tumba"],
  Karongi: ["Bwishyura", "Gashari", "Gishyita", "Gitesi", "Mubuga", "Murambi", "Murundi", "Mutuntu", "Rubengera", "Rugabano", "Ruganda", "Rwankuba", "Twumba"],
  Kicukiro: ["Gahanga", "Gatenga", "Gikondo", "Kagarama", "Kanombe", "Kicukiro", "Kigarama", "Masaka", "Niboye", "Nyarugunga"],
  Muhanga: ["Cyeza", "Kabacuzi", "Kibangu", "Kiyumba", "Muhanga", "Mushishiro", "Nyabinoni", "Nyamabuye", "Nyarusange", "Rongi", "Rugendabari", "Shyogwe"],
  Musanze: ["Busogo", "Cyuve", "Gacaca", "Gashaki", "Gataraga", "Kimonyi", "Kinigi", "Muhoza", "Muko", "Musanze", "Nkotsi", "Nyange", "Remera", "Rwaza", "Shingiro"],
  Nyagatare: ["Gatunda", "Karama", "Karangazi", "Katabagemu", "Kiyombe", "Matimba", "Mimuli", "Mukama", "Musheli", "Nyagatare", "Rukomo", "Rwempasha", "Rwimiyaga", "Tabagwe"],
  Nyarugenge: ["Gitega", "Kanyinya", "Kigali", "Kimisagara", "Mageragere", "Muhima", "Nyakabanda", "Nyamirambo", "Nyarugenge", "Rwezamenyo"],
  Rubavu: ["Bugeshi", "Busasamana", "Cyanzarwe", "Gisenyi", "Kanama", "Kanzenze", "Mudende", "Nyakiliba", "Nyamyumba", "Nyundo", "Rubavu", "Rugerero"],
  Rusizi: ["Bugarama", "Butare", "Bweyeye", "Gashonga", "Giheke", "Gihundwe", "Gikundamvura", "Gitambi", "Kamembe", "Muganza", "Mururu", "Nkanka", "Nkombo", "Nkungu", "Nyakabuye", "Nyakarenzo", "Nzahaha", "Rwimbogo"],
  Rwamagana: ["Fumbwe", "Gahengeri", "Gishari", "Karenge", "Kigabiro", "Muhazi", "Munyaga", "Munyiginya", "Musha", "Muyumbu", "Mwulire", "Nyakaliro", "Nzige", "Rubona"],
};

const PROVINCE: Record<string, string> = {
  Bugesera: "Eastern Province",
  Gasabo: "City of Kigali",
  Gicumbi: "Northern Province",
  Huye: "Southern Province",
  Karongi: "Western Province",
  Kicukiro: "City of Kigali",
  Muhanga: "Southern Province",
  Musanze: "Northern Province",
  Nyagatare: "Eastern Province",
  Nyarugenge: "City of Kigali",
  Rubavu: "Western Province",
  Rusizi: "Western Province",
  Rwamagana: "Eastern Province",
};

/** Districts as combobox options, with their province as the second line. */
export const DISTRICT_OPTIONS = Object.keys(SECTORS_BY_DISTRICT).map((d) => ({ value: d, label: d, description: PROVINCE[d] }));

/** The sectors of a district as combobox options. */
export const sectorOptions = (district: string) => (SECTORS_BY_DISTRICT[district] ?? []).map((s) => ({ value: `${district}/${s}`, label: s }));

/** Every sector with its district as the second line: one long list for a search across districts. */
export const ALL_SECTOR_OPTIONS = Object.entries(SECTORS_BY_DISTRICT).flatMap(([d, list]) => list.map((s) => ({ value: `${d}/${s}`, label: s, description: d })));
