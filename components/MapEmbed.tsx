// Karte über OpenStreetMap: kein API-Schlüssel, keine Google-Cookies (datenschutzfreundlich).
// Beispielstandort: Martinsplatz, Churer Altstadt.
const LAT = 46.8494;
const LON = 9.5334;

export default function MapEmbed({ title, note, linkLabel }: { title: string; note: string; linkLabel: string }) {
  const bbox = [LON - 0.004, LAT - 0.002, LON + 0.004, LAT + 0.002].join(",");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${LAT},${LON}`;
  return (
    <figure style={{ margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="map-frame arch-sm">
        <iframe title={title} src={src} loading="lazy" referrerPolicy="no-referrer" />
      </div>
      <figcaption className="allergens" style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between" }}>
        <span>{note}</span>
        <a href={`https://www.google.com/maps/search/?api=1&query=${LAT},${LON}`} target="_blank" rel="noopener noreferrer">{linkLabel} ↗</a>
      </figcaption>
    </figure>
  );
}
