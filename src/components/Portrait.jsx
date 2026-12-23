export function Portrait({name}) {
  const initial = (name || "E").slice(0, 1).toUpperCase();
  return (
    <svg className="portrait-art" viewBox="0 0 120 120" role="img" aria-label={"Portrait of " + (name || "character")}>
      <defs>
        <radialGradient id="glow" cx="50%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#8d7cff"/>
          <stop offset="100%" stopColor="#12141c"/>
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill="url(#glow)" stroke="#e0c58d" strokeWidth="2"/>
      <circle cx="60" cy="48" r="16" fill="#efe8dc" opacity="0.9"/>
      <path d="M34 92c6-16 16-24 26-24s20 8 26 24" fill="#efe8dc" opacity="0.85"/>
      <text x="60" y="54" textAnchor="middle" fontSize="16" fill="#1b2030">{initial}</text>
    </svg>
  );
}
