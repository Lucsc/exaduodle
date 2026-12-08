import { useEffect, useState } from "react";
import { copyToClipboard } from "../utils/share";
import "./ShareButton.css";

export function ShareButton({ getText, label = "Partager mon résultat" }) {
  const [state, setState] = useState("idle"); // idle | copied | error

  useEffect(() => {
    if (state === "idle") return undefined;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  const handleClick = async () => {
    const ok = await copyToClipboard(getText());
    setState(ok ? "copied" : "error");
  };

  return (
    <div className="share">
      <button
        type="button"
        className={`share__button share__button--${state}`}
        onClick={handleClick}
      >
        {state === "copied" ? "✅ Copié !" : state === "error" ? "❌ Copie impossible" : `📋 ${label}`}
      </button>
      <p className="share__hint" aria-live="polite">
        {state === "copied"
          ? "Colle-le dans Teams pour la pause de 16h ☕"
          : "Sans spoiler : seules les cases vertes et rouges sont partagées"}
      </p>
    </div>
  );
}
