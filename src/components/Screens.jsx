import { Portrait } from "./Portrait.jsx";
import { publicAsset } from "../public-asset.js";

export function ProfileScreen({player}) {
  return (
    <section className="screen-profile">
      <Portrait name={player.name}/>
      <div>
        <small>CHARACTER</small>
        <h2>{player.name}</h2>
        <p>{player.occupation} · age {player.age} · {player.location}</p>
        <ul className="attr-list">
          {Object.entries(player.skills || {}).map(([key, value]) => <li key={key}><span>{key}</span><strong>{value}</strong></li>)}
        </ul>
      </div>
    </section>
  );
}

export function DungeonScreen({game, run}) {
  const dungeons = game.world.dungeons?.dungeons || [];
  return (
    <section className="screen-dungeons">
      <header className="screen-head"><small>DELVES</small><h2>Dungeons and expeditions</h2><p>Pressure and outbreaks are live. Full delve maps are not implemented.</p></header>
      {dungeons.map(dungeon => (
        <article className="dungeon-card" key={dungeon.id}>
          <h3>{dungeon.name}</h3>
          <p>{dungeon.kingdomId} · tier {dungeon.tier} · pressure {dungeon.pressure}</p>
          <p>{dungeon.outbreak?.status === "active" ? "Outbreak active, severity " + dungeon.outbreak.severity : "No active outbreak"}</p>
          <div className="button-list">
            <button onClick={() => run({type:"dungeon-clear", id:dungeon.id})}>Clear pressure</button>
            <button onClick={() => run({type:"dungeon-resolve", id:dungeon.id})}>Resolve outbreak</button>
          </div>
        </article>
      ))}
    </section>
  );
}

export function InventoryScreen({player}) {
  const items = Object.entries(player.inventory || {});
  return (
    <section className="screen-inventory">
      <header className="screen-head"><small>BELONGINGS</small><h2>Inventory and equipment</h2><p>Known goods and the current weapon. A full equipment paper-doll is not implemented.</p></header>
      <img className="equipment-art" src={publicAsset("art/equipment-still.jpg")} alt="Original still life of a sword, cloak, and crystal"/>
      <div className="item-grid">{items.length ? items.map(([id, qty]) => <article key={id}><strong>{id}</strong><span>{qty}</span></article>) : <p>No goods carried.</p>}</div>
    </section>
  );
}

export function JournalScreen({game}) {
  return (
    <section className="screen-journal">
      <header className="screen-head"><small>RECORD</small><h2>Journal and chronicle</h2><p>Achievements are not a separate system yet. The chronicle is the record.</p></header>
      <div className="chronicle-list">{game.world.chronicle.map(entry => <article key={entry.id}><small>{entry.date} · {entry.kind}</small><p>{entry.text}</p></article>)}</div>
    </section>
  );
}
