import "./ActionFooter.css";

function suffix(status) {
  if (status === "won") return " ✓";
  if (status === "lost") return " ✗";
  return "";
}

export function ActionFooter({
  showZoomButton,
  onSelectZoom,
  zoomStatus,
  showEmojiButton,
  onSelectEmoji,
  emojiStatus,
  showCitationButton,
  onSelectCitation,
  citationStatus,
  showBackButton,
  onBack
}) {
  return (
    <footer className="action-footer">
      {showZoomButton && (
        <button className="action-footer__button" onClick={onSelectZoom}>
          🔍 Trouve avec l&apos;image{suffix(zoomStatus)}
        </button>
      )}
      {showEmojiButton && (
        <button className="action-footer__button" onClick={onSelectEmoji}>
          😊 Trouve avec les emojis{suffix(emojiStatus)}
        </button>
      )}
      {showCitationButton && (
        <button className="action-footer__button" onClick={onSelectCitation}>
          💬 Qui a dit ça ?{suffix(citationStatus)}
        </button>
      )}
      {showBackButton && (
        <button className="action-footer__button" onClick={onBack}>
          ← Trouve ton collègue
        </button>
      )}
    </footer>
  );
}
