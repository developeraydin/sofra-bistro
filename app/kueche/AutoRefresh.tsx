"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Lädt die Liste regelmässig neu, damit neue Reservierungen und Stornos ohne Klick erscheinen.
export default function AutoRefresh({ seconds = 60 }: { seconds?: number }) {
  const router = useRouter();
  const [time, setTime] = useState("");
  useEffect(() => {
    const stampNow = () => setTime(new Date().toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" }));
    stampNow();
    const id = setInterval(() => { router.refresh(); stampNow(); }, seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return <span className="faint">Aktualisiert {time} · automatisch jede Minute</span>;
}
