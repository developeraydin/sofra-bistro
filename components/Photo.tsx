import Image from "next/image";

// Zeigt ein Foto im Rahmen; ohne Bildquelle erscheint ein beschrifteter Platzhalter.
export default function Photo({ label, src, className = "", priority = false }: {
  label: string; src?: string; className?: string; priority?: boolean;
}) {
  if (!src) {
    return <div className={`photo ${className}`} role="img" aria-label={label}>{label}</div>;
  }
  return (
    <div className={`photo has-image ${className}`}>
      <Image src={src} alt={label} fill priority={priority} sizes="(max-width: 700px) 100vw, 50vw" style={{ objectFit: "cover" }} />
    </div>
  );
}
