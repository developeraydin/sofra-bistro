import type { MetadataRoute } from "next";

// Lernprojekt: Suchmaschinen sollen die Seite nicht aufnehmen.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
