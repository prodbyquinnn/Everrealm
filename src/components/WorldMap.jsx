import { KINGDOMS } from "../game/world/kingdoms.js";
import { canTravel } from "../game/world/travel-graph.js";
import { publicAsset } from "../public-asset.js";

const positions = {
  vaeldorn:[18,22], dravak:[34,18], noxhaven:[50,16], ashenmere:[68,24],
  velthara:[82,20], korvath:[28,40], lirien:[46,38], thornwald:[64,42],
  "sable-coast":[80,44], highreach:[24,62], marrowfen:[48,64], caelstrom:[72,66]
};

export function WorldMap({game, onTravel}) {
  const here = game.player.locationId || game.player.location;
  return (
    <section className="screen-map">
      <header className="screen-head"><small>WORLD</small><h2>The twelve kingdoms</h2><p>Travel only where the approved graph allows. Borders and rivers are unchanged.</p></header>
      <div className="map-board" role="img" aria-label="Everrealm world map" style={{backgroundImage:"url(" + publicAsset("art/kingdom-night.jpg") + ")"}}>
        <svg className="map-rivers" viewBox="0 0 100 100" aria-hidden="true"><path d="M10 70 C 30 60, 50 75, 90 55" fill="none" stroke="#7ea0c4" strokeWidth="1.2"/></svg>
        {KINGDOMS.map(kingdom => {
          const [x,y] = positions[kingdom.id] || [50,50];
          const open = canTravel(here, kingdom.capitalId, game.player.licenses || []);
          return (
            <button key={kingdom.id} className={"map-kingdom" + (here === kingdom.capitalId ? " here" : "")} style={{left:x+"%", top:y+"%"}} disabled={!open.ok && here !== kingdom.capitalId} onClick={() => open.ok && onTravel(kingdom.capitalId)}>
              <strong>{kingdom.name}</strong>
              <small>{kingdom.cityIds.length} cities</small>
            </button>
          );
        })}
      </div>
      <div className="city-list">
        {KINGDOMS.map(kingdom => <article key={kingdom.id}><h3>{kingdom.name}</h3><p>{kingdom.cityIds.join(", ")}</p></article>)}
      </div>
    </section>
  );
}
