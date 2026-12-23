export function LifeScreen({ game, run }) {
  const p = game.player;
  return (
    <section className="screen-life realm-panel">
      <header className="screen-head"><small>LIFE</small><h2>{p.stage}</h2><p>Age {p.age} in {p.location}. Family standing {p.family?.standing || "unknown"}.</p></header>
      <div className="choice-grid">
        <button onClick={() => run({ type: "study" })}><strong>Study</strong><span>Knowledge {p.skills.knowledge}</span></button>
        <button onClick={() => run({ type: "train" })}><strong>Train</strong><span>Fitness {p.skills.fitness}</span></button>
        <button onClick={() => run({ type: "craft" })}><strong>Craft</strong><span>Craft {p.skills.craft}</span></button>
        <button onClick={() => run({ type: "explore" })}><strong>Explore</strong><span>{p.location}</span></button>
        <button onClick={() => run({ type: "rest", energy: 0 })}><strong>Rest</strong><span>Energy {p.energy}</span></button>
      </div>
      <div className="need-board">
        {Object.entries(p.needs || {}).map(([key, value]) => <div key={key}><span>{key}</span><i style={{ width: value + "%" }}/><b>{value}</b></div>)}
      </div>
    </section>
  );
}

export function WorldScreen({ game, run, locations }) {
  const p = game.player;
  return (
    <section className="screen-world realm-panel">
      <header className="screen-head"><small>PLACES</small><h2>Known places</h2><p>Travel uses the existing location list. The map remains the approved route view.</p></header>
      <div className="place-grid">
        {locations.map(place => (
          <article key={place.id} className={p.location === place.name ? "here" : ""}>
            <strong>{place.name}</strong>
            <span>{place.region}</span>
            <p>{place.description}</p>
            <button onClick={() => run({ type: "travel", id: place.id, energy: 0 })}>{p.location === place.name ? "You are here" : "Travel"}</button>
          </article>
        ))}
      </div>
    </section>
  );
}
