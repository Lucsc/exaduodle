import { useCallback, useEffect, useState } from "react";
import { useGame } from "./hooks/useGame";
import { MAX_GUESSES } from "./data/entities";
import { buildShareText } from "./utils/share";
import { Header } from "./components/Header";
import { SearchInput } from "./components/SearchInput";
import { GuessRow } from "./components/GuessRow";
import { ResultBanner } from "./components/ResultBanner";
import { ProgressBar } from "./components/ProgressBar";
import { AttributeHeader } from "./components/AttributeHeader";
import { ZoomChallengePage } from "./components/ZoomChallengeModal";
import { BonusSelector } from "./components/BonusSelector";
import { ActionFooter } from "./components/ActionFooter";
import { EmojiChallengePage } from "./components/EmojiChallengePage";
import { CitationChallengePage } from "./components/CitationChallengePage";
import { ShareButton } from "./components/ShareButton";
import "./App.css";

const isFinished = (status) => status === "won" || status === "lost";

export default function App() {
  const {
    guesses,
    gameStatus,
    input,
    suggestions,
    error,
    handleInputChange,
    handleSubmit,
    submitGuess,
    target,
    yesterdayTarget,
    puzzleNumber,
    stats,
    zoomTarget,
    zoomGuesses,
    zoomStatus,
    zoomChallenge,
    zoomInput,
    zoomSuggestions,
    zoomError,
    handleZoomInputChange,
    handleZoomSubmit,
    submitZoomGuess,
    emojiTarget,
    emojiGuesses,
    emojiStatus,
    emojiChallenge,
    emojiInput,
    emojiSuggestions,
    emojiError,
    handleEmojiInputChange,
    handleEmojiSubmit,
    submitEmojiGuess,
    citationTarget,
    citationGuesses,
    citationStatus,
    citationChallenge,
    citationRevealedHints,
    revealCitationHint,
    citationInput,
    citationSuggestions,
    citationError,
    handleCitationInputChange,
    handleCitationSubmit,
    submitCitationGuess,
  } = useGame();
  const [showBonusSelector, setShowBonusSelector] = useState(false);
  const [activePage, setActivePage] = useState(null); // null | "zoom" | "emoji" | "citation"
  // Statut du défi au moment où on ouvre sa page : la fenêtre des défis ne
  // s'ouvre que si on le termine pendant cette visite.
  const [pageStartStatus, setPageStartStatus] = useState(null);
  // Statut au chargement : la fenêtre bonus ne s'ouvre automatiquement que si
  // la partie se termine pendant la visite (pas à chaque rechargement).
  const [initialGameStatus] = useState(gameStatus);

  const zoomDone = isFinished(zoomStatus);
  const hasBonus = !!(zoomChallenge || emojiChallenge || citationChallenge);
  const allBonusesDone = [zoomStatus, emojiStatus, citationStatus].every(
    (status) => isFinished(status) || status === "unavailable"
  );

  const bonusResults = [
    { key: "zoom", status: zoomStatus, guessCount: zoomGuesses.length },
    { key: "emoji", status: emojiStatus, guessCount: emojiGuesses.length },
    { key: "citation", status: citationStatus, guessCount: citationGuesses.length },
  ];

  const getShareText = () =>
    buildShareText({ puzzleNumber, guesses, gameStatus, bonuses: bonusResults });

  const bonusStatus = { zoom: zoomStatus, emoji: emojiStatus, citation: citationStatus };
  const activeStatus = activePage ? bonusStatus[activePage] : null;

  const openPage = (page) => {
    setShowBonusSelector(false);
    setPageStartStatus(bonusStatus[page]);
    setActivePage(page);
    window.scrollTo(0, 0);
  };
  const closePage = () => setActivePage(null);
  const closeBonusSelector = useCallback(() => setShowBonusSelector(false), []);

  // Bas de page : les autres jeux du jour (✓ / ✗ quand ils sont faits), plus
  // le retour au jeu principal quand on est sur un défi bonus.
  const renderFooter = (currentPage) => (
    <ActionFooter
      showZoomButton={!!zoomChallenge && currentPage !== "zoom"}
      onSelectZoom={() => openPage("zoom")}
      zoomStatus={zoomStatus}
      showEmojiButton={!!emojiChallenge && currentPage !== "emoji"}
      onSelectEmoji={() => openPage("emoji")}
      emojiStatus={emojiStatus}
      showCitationButton={!!citationChallenge && currentPage !== "citation"}
      onSelectCitation={() => openPage("citation")}
      citationStatus={citationStatus}
      showBackButton={currentPage !== null}
      onBack={closePage}
    />
  );

  // Show bonus selector after main game completes
  useEffect(() => {
    if (initialGameStatus === "playing" && gameStatus !== "playing" && hasBonus) {
      const timer = setTimeout(() => {
        setShowBonusSelector(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [gameStatus, hasBonus, initialGameStatus]);

  // Auto-return from zoom page when completed and show next modal
  useEffect(() => {
    if (activePage === "zoom" && zoomDone) {
      const timer = setTimeout(() => {
        setActivePage(null);
        setShowBonusSelector(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [zoomDone, activePage]);

  // Emojis et citation : on reste sur la page pour voir le résultat (photo,
  // auteur de la citation…) et la fenêtre des défis s'ouvre par-dessus.
  useEffect(() => {
    const isEmojiOrCitation = activePage === "emoji" || activePage === "citation";
    if (isEmojiOrCitation && pageStartStatus === "playing" && isFinished(activeStatus)) {
      const timer = setTimeout(() => setShowBonusSelector(true), 1500);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [activePage, activeStatus, pageStartStatus]);

  const lastGuessCount = gameStatus === "won" ? guesses.length : undefined;

  return (
    <div className="app">
      {activePage === "zoom" ? (
        <ZoomChallengePage
          zoomChallenge={zoomChallenge}
          zoomTarget={zoomTarget}
          zoomStatus={zoomStatus}
          zoomGuesses={zoomGuesses}
          zoomInput={zoomInput}
          zoomSuggestions={zoomSuggestions}
          zoomError={zoomError}
          onZoomInputChange={handleZoomInputChange}
          onZoomSubmit={handleZoomSubmit}
          onZoomSelect={submitZoomGuess}
          onBack={closePage}
          footer={renderFooter("zoom")}
        />
      ) : activePage === "emoji" ? (
        <EmojiChallengePage
          emojiChallenge={emojiChallenge}
          emojiTarget={emojiTarget}
          emojiStatus={emojiStatus}
          emojiGuesses={emojiGuesses}
          emojiInput={emojiInput}
          emojiSuggestions={emojiSuggestions}
          emojiError={emojiError}
          onEmojiInputChange={handleEmojiInputChange}
          onEmojiSubmit={handleEmojiSubmit}
          onEmojiSelect={submitEmojiGuess}
          onBack={closePage}
          footer={renderFooter("emoji")}
        />
      ) : activePage === "citation" ? (
        <CitationChallengePage
          citationChallenge={citationChallenge}
          citationTarget={citationTarget}
          citationStatus={citationStatus}
          citationGuesses={citationGuesses}
          citationRevealedHints={citationRevealedHints}
          onRevealHint={revealCitationHint}
          citationInput={citationInput}
          citationSuggestions={citationSuggestions}
          citationError={citationError}
          onCitationInputChange={handleCitationInputChange}
          onCitationSubmit={handleCitationSubmit}
          onCitationSelect={submitCitationGuess}
          onBack={closePage}
          footer={renderFooter("citation")}
        />
      ) : (
        <>
          <Header stats={stats} highlightGuessCount={lastGuessCount} />

          <main className="main">
            <section className="hero">
              <p className="hero__eyebrow">Défi du jour · #{puzzleNumber}</p>
              <h1 className="hero__title">
                Devine ton collègue <br />
                <span className="hero__accent">Exaduo</span> du jour
              </h1>
              {yesterdayTarget && (
                <p className="hero__sub">
                  Hier, c&apos;était <strong>{yesterdayTarget.name}</strong>
                </p>
              )}
            </section>

            <div className="section">
              <ProgressBar current={guesses.length} max={MAX_GUESSES} />
            </div>

            {gameStatus !== "playing" && (
              <div className="section">
                <ResultBanner
                  status={gameStatus}
                  target={target}
                  guessCount={guesses.length}
                />
                <ShareButton getText={getShareText} />
              </div>
            )}

            {gameStatus === "playing" && (
              <div className="section">
                <SearchInput
                  input={input}
                  suggestions={suggestions}
                  error={error}
                  onInputChange={handleInputChange}
                  onSubmit={handleSubmit}
                  onSelect={submitGuess}
                  disabled={gameStatus !== "playing"}
                />
              </div>
            )}

            {guesses.length > 0 && (
              <div className="section guesses-section">
                <AttributeHeader />
                <div className="guesses-list">
                  {[...guesses].reverse().map((guess, i) => (
                    <GuessRow
                      key={guess.entity.id}
                      guess={guess}
                      isNew={i === 0}
                    />
                  ))}
                </div>
              </div>
            )}

            {guesses.length === 0 && gameStatus === "playing" && (
              <div className="empty-state">
                <div className="empty-state__icon">🔍</div>
                <p>Tes essais apparaîtront ici</p>
              </div>
            )}
          </main>

          {gameStatus !== "playing" && renderFooter(null)}

          <footer className="footer">
            <span>Exaduodle — Un défi quotidien par </span>
            <a href="https://www.exaduo.fr" target="_blank" rel="noreferrer">
              Exaduo
            </a>
          </footer>
        </>
      )}

      <BonusSelector
        isOpen={showBonusSelector}
        onClose={closeBonusSelector}
        allDone={allBonusesDone}
        getShareText={getShareText}
        bonuses={bonusResults.map((bonus) => ({
          ...bonus,
          onSelect: () => openPage(bonus.key),
        }))}
      />
    </div>
  );
}
