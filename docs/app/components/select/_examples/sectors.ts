/* Sectors of economic activity an employer registers under, in the order of the international
   classification (ISIC) that RDB uses. In a product these come from the service's reference data. */
export const SECTORS = [
  { value: "agriculture", label: "Agriculture, forestry and fishing" },
  { value: "mining", label: "Mining and quarrying" },
  { value: "manufacturing", label: "Manufacturing" },
  { value: "energy", label: "Electricity and gas supply" },
  { value: "water", label: "Water supply and waste management" },
  { value: "construction", label: "Construction" },
  { value: "trade", label: "Wholesale and retail trade" },
  { value: "transport", label: "Transport and storage" },
  { value: "hospitality", label: "Hotels and restaurants" },
  { value: "ict", label: "Information and communication" },
  { value: "finance", label: "Finance and insurance" },
  { value: "real-estate", label: "Real estate" },
  { value: "professional", label: "Professional, scientific and technical services" },
  { value: "administrative", label: "Administrative and support services" },
  { value: "public", label: "Public administration" },
  { value: "education", label: "Education" },
  { value: "health", label: "Health and social work" },
  { value: "arts", label: "Arts, entertainment and recreation" },
  { value: "other-services", label: "Other services" },
  { value: "households", label: "Households as employers of domestic workers" },
] as const;
