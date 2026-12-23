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
      <path d="M28 78c8-22 18-30 32-30s24 8 32 30" fill="#2a2450"/>
      <circle cx="60" cy="46" r="14" fill="#f3e7d3"/>
      <path d="M46 44c4-8 24-8 28 0" fill="none" stroke="#1b2030" strokeWidth="2"/>
      <text x="60" y="54" textAnchor="middle" fontSize="16" fill="#1b2030">{initial}</text>
    </svg>
  );
}
