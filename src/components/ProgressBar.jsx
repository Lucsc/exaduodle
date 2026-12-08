import "./ProgressBar.css";

export function ProgressBar({ current, max }) {
  const remaining = Math.max(0, max - current);

  return (
    <div className="progress">
      <div
        className="progress-bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-label={`${current} tentatives sur ${max}`}
      >
        {Array.from({ length: max }).map((_, i) => (
          <div
            key={i}
            className={`progress-bar__dot ${i < current ? "progress-bar__dot--used" : ""}`}
          />
        ))}
      </div>
      <span className="progress__label">
        {remaining === 0
          ? `${max} essais utilisés`
          : `${remaining} essai${remaining > 1 ? "s" : ""} restant${remaining > 1 ? "s" : ""}`}
      </span>
    </div>
  );
}
