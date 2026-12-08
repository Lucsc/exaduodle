import { useEffect, useState } from "react";
import { msUntilNextDay } from "../utils/daily";

function format(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

/**
 * Compte à rebours jusqu'à minuit. À minuit, la page se recharge pour charger
 * le nouveau défi (utile pour ceux qui laissent l'onglet ouvert).
 */
export function Countdown({ className = "" }) {
  const [remaining, setRemaining] = useState(() => msUntilNextDay());

  useEffect(() => {
    const timer = setInterval(() => {
      const ms = msUntilNextDay();
      setRemaining(ms);
      if (ms <= 1000) {
        clearInterval(timer);
        setTimeout(() => window.location.reload(), 1500);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className={className}>
      Prochain collègue dans <strong>{format(remaining)}</strong>
    </span>
  );
}
