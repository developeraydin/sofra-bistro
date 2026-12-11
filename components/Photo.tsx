// Platzhalter für echte Fotos. Später durch <Image> mit eigenen Bildern ersetzen.
export default function Photo({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div className={`photo ${className}`} role="img" aria-label={label}>
      {label}
    </div>
  );
}
