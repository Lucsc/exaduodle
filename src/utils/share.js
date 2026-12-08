import { MAX_GUESSES } from "../data/entities";

const BONUS_ICONS = { zoom: "🔍", emoji: "😊", citation: "💬" };

export function getGameUrl() {
  return `${window.location.origin}${import.meta.env.BASE_URL}`;
}

/**
 * Texte à coller dans Teams, sans spoiler :
 *
 *   🧩 Exaduodle #169 — 4/8
 *   🟥🟩🟥🟥🟩🟥🟥🟩
 *   …
 *   Bonus : 🔍 2 · 😊 1 · 💬 ✗
 */
export function buildShareText({ puzzleNumber, guesses, gameStatus, bonuses = [] }) {
  const score = gameStatus === "won" ? guesses.length : "X";
  const lines = [`🧩 Exaduodle #${puzzleNumber} — ${score}/${MAX_GUESSES}`];

  for (const guess of guesses) {
    lines.push(guess.result.map((r) => (r.status === "correct" ? "🟩" : "🟥")).join(""));
  }

  const bonusParts = bonuses
    .filter(({ status }) => status === "won" || status === "lost")
    .map(({ key, status, guessCount }) =>
      `${BONUS_ICONS[key]} ${status === "won" ? guessCount : "✗"}`
    );
  if (bonusParts.length > 0) {
    lines.push(`Bonus : ${bonusParts.join(" · ")}`);
  }

  lines.push(getGameUrl());
  return lines.join("\n");
}

export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Repli pour les navigateurs/contextes sans API Clipboard.
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  }
}
