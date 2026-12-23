import { courses, jobs, swordStyles } from "../game/engine.js";
import { createBirth } from "../game/reincarnation.js";
import { availableChildhoodDecisions } from "../game/reincarnation.js";
import { SPELL_CATALOG } from "../game/spells.js";
import { effectiveCost } from "../game/spell-effects.js";
import { formatCurrency, BUSINESS_CATALOG, BUSINESS_LIMIT } from "../game/economy.js";
import { goodsCatalog } from "../game/living-ledger.js";
import { Portrait } from "./Portrait.jsx";
import AccountFeedback from "./AccountFeedback.jsx";

export function MonthlyScreen({ game, run, setActive }) {
  const p = game.player;
  return (
    <section className="screen-month">
      <header className="screen-head"><small>THIS MONTH</small><h2>What will you do?</h2><p>{p.age < 16 ? "You are still a child. Some paths are closed." : "Adult actions are open. The world advances with the month."}</p></header>
      <div className="choice-grid">
        <button onClick={() => run({ type: "study" })}><strong>Study</strong><span>Knowledge</span></button>
        <button onClick={() => run({ type: "explore" })}><strong>Explore</strong><span>{p.location}</span></button>
        <button onClick={() => run({ type: "rest", energy: 0 })}><strong>Rest</strong><span>Recover</span></button>
        <button onClick={() => run({ type: "event-roll", energy: 0 })}><strong>Seek an event</strong><span>Choice</span></button>
        <button onClick={() => setActive("map")}><strong>Travel</strong><span>Open the map</span></button>
        <button onClick={() => run({ type: "advance-month", energy: 0 })} disabled={!!game.world.pendingEvent}><strong>Advance month</strong><span>Move the world</span></button>
      </div>
      {p.age < 16 && (
        <article className="child-board">
          <h3>Childhood</h3>
          <p>Stage {p.stage}. Family standing {p.family?.standing || "unknown"}.</p>
          {availableChildhoodDecisions(p).map(choice => <button key={choice.id} onClick={() => run({ type: "childhood-decision", id: choice.id })}>{choice.text}</button>)}
          <button onClick={() => run({ type: "childhood-month" })}>Quiet month at home</button>
        </article>
      )}
    </section>
  );
}

export function MagicScreen({ game, run }) {
  const p = game.player;
  const known = SPELL_CATALOG.filter(spell => p.magicState?.knownSpells?.includes(spell.id));
  const learnable = SPELL_CATALOG.filter(spell => !p.magicState?.knownSpells?.includes(spell.id)).slice(0, 6);
  return (
    <section className="screen-magic">
      <header className="screen-head"><small>MAGIC</small><h2>Mana and spells</h2><p>Rank {p.magicState?.rank || "F"} · mana {p.magicState?.mana || 0}/{p.magicState?.manaCapacity || 0} · efficiency {p.magicState?.efficiency || 0}</p></header>
      <div className="two-col">
        <article>
          <h3>Practice</h3>
          <button onClick={() => run({ type: "training", track: "magic", focus: "control", energy: 12 })}>Control practice</button>
          <button onClick={() => run({ type: "training", track: "magic", focus: "theory", energy: 12 })}>Theory study</button>
          <p>Control {p.training.magic.control} · Theory {p.training.magic.theory}</p>
        </article>
        <article>
          <h3>Known spells</h3>
          {known.map(spell => <button key={spell.id} onClick={() => run({ type: "cast", id: spell.id })}>{spell.name} · {effectiveCost(spell, p.magicState)}</button>)}
          {!known.length && <p>No spells known.</p>}
          <h3>Available to learn</h3>
          {learnable.map(spell => <button key={spell.id} onClick={() => run({ type: "learn-spell", id: spell.id })}>{spell.name} · {spell.school}</button>)}
        </article>
      </div>
    </section>
  );
}

export function CombatScreen({ game, run }) {
  const p = game.player;
  const style = swordStyles.find(item => item.id === p.combat.swordStyle)?.name || p.combat.swordStyle;
  return (
    <section className="screen-combat">
      <header className="screen-head"><small>BLADE</small><h2>Swordsmanship</h2><p>Style {style}. Weapon {p.combat.weapon.id}, condition {p.combat.weapon.condition}.</p></header>
      <div className="choice-grid">
        <button onClick={() => run({ type: "training", track: "swordsmanship", focus: "forms", energy: 12 })}><strong>Forms</strong><span>Level {p.skills.swordsmanship}</span></button>
        <button onClick={() => run({ type: "repair-weapon", energy: 0 })}><strong>Repair</strong><span>{formatCurrency(Math.max(1, Math.ceil((100 - p.combat.weapon.condition) / 10)))}</span></button>
        <button onClick={() => run({ type: "npc-spar", energy: 0 })}><strong>Spar</strong><span>Uses existing opponent rules</span></button>
      </div>
      <p>Proficiency {p.combat.proficiency.practiceSword}. Sessions {p.training.swordsmanship.sessions}.</p>
    </section>
  );
}

export function SocialScreen({ game, run }) {
  const p = game.player;
  return (
    <section className="screen-social">
      <header className="screen-head"><small>PEOPLE</small><h2>Relationships and guilds</h2><p>Family standing {p.family?.standing || "unknown"}. One organization at a time.</p></header>
      <div className="two-col">
        <article>
          <h3>Household</h3>
          <p>{p.household?.spouse ? "Spouse " + p.household.spouse.name : "Unmarried"} · children {(p.household?.children || []).length}</p>
          <p>Will: {p.household?.will?.heirName || "none"}</p>
          {(p.household?.children || []).map(child => <p key={child.id}>{child.name} · age {child.age} · {child.personality || "steady"} · {child.ambition || "study"} · knowledge {child.skills?.knowledge || 0}</p>)}
          <button onClick={() => run({ type: "marry", npc: game.world.npcs[0]?.id })}>Marry the first nearby bond</button>
          <button onClick={() => run({ type: "have-child" })}>Have a child</button>
          <button onClick={() => run({ type: "set-will", id: p.household?.children?.[0]?.id || p.household?.spouse?.id })}>Name first heir</button>
          <button onClick={() => run({ type: "settle-estate" })}>Settle estate once</button>
          {game.world.npcs.slice(0, 8).map(npc => <button key={npc.id} onClick={() => run({ type: "social", npc: npc.id })}>{npc.name} · bond {npc.relationship}</button>)}
        </article>
        <article>
          <h3>Organizations</h3>
          {game.world.organizations.map(org => <button key={org.id} onClick={() => run({ type: "join", id: org.id, energy: 0 })}>{org.name} · {p.relationships[org.id] ? "Member" : "Join"}</button>)}
          <p>Rank progression is not implemented. Joining starts at initiate.</p>
        </article>
      </div>
    </section>
  );
}

export function EconomyScreen({ game, run, money }) {
  const p = game.player;
  const market = game.world.livingLedger.kingdoms.vaeldorn;
  return (
    <section className="screen-economy">
      <header className="screen-head"><small>LEDGER</small><h2>Currency and markets</h2><p>Wallet {money}. Debt {formatCurrency(p.finance.debt)}. Confidence {market.treasury.confidence}.</p></header>
      <div className="choice-grid">
        <button onClick={() => run({ type: "borrow", index: 0, amount: 10 })}><strong>Borrow 10</strong><span>From Vaeldorn treasury</span></button>
        <button onClick={() => run({ type: "exchange", from: 0, to: 1, amount: 20 })}><strong>Exchange 20</strong><span>Vaeldorn to Dravak</span></button>
      </div>
      <div className="item-grid">
        {goodsCatalog.slice(0, 8).map(good => {
          const row = market.goods[good.id];
          return <article key={good.id}><strong>{good.name}</strong><span>{formatCurrency(row.price)}</span><button onClick={() => run({ type: "market-trade", item: good.id, quantity: 1, side: "buy", energy: 0 })}>Buy</button></article>;
        })}
      </div>
    </section>
  );
}

export function BusinessScreen({ game, run }) {
  const p = game.player;
  const owned = Array.isArray(p.businesses) ? p.businesses : (p.business ? [p.business] : []);
  return (
    <section className="screen-business">
      <header className="screen-head"><small>HOLDINGS</small><h2>Businesses and property</h2><p>{owned.length}/{BUSINESS_LIMIT} businesses. Properties {p.properties.length}.</p></header>
      <div className="two-col">
        <article>
          <h3>Found a business</h3>
          {BUSINESS_CATALOG.map(type => <button key={type.id} disabled={owned.length >= BUSINESS_LIMIT || p.money < type.startupCost} onClick={() => run({ type: "business", businessType: type.id, energy: 0 })}>{type.name} · {formatCurrency(type.startupCost)}</button>)}
        </article>
        <article>
          <h3>Owned</h3>
          {owned.map(business => <button key={business.id} onClick={() => run({ type: "business-select", id: business.id, energy: 0 })}>{business.name} · {formatCurrency(business.cash)}</button>)}
          {!owned.length && <p>No businesses yet.</p>}
        </article>
      </div>
    </section>
  );
}

export function AccountScreen({ game, authUser, onCloudLoad, onOwnerCheat }) {
  return (
    <section className="screen-account">
      <header className="screen-head"><small>ACCOUNT</small><h2>Settings and saves</h2><p>{authUser ? "Signed in." : "Local play. Sign in for cloud life slots."}</p></header>
      <AccountFeedback game={game} onCloudLoad={onCloudLoad} onOwnerCheat={onOwnerCheat}/>
    </section>
  );
}

export function BirthPreview({ name }) {
  const birth = createBirth({ name });
  return (
    <div className="birth-card">
      <Portrait name={name || birth.firstName}/>
      <small>AGE-ZERO BIRTH</small>
      <h2>{name || birth.name}</h2>
      <p>Born in {birth.birthplace}, {birth.kingdomId}. Family standing: {birth.family.standing}. Household: {birth.family.household}.</p>
      <p>Parents: {birth.family.parentA} and {birth.family.parentB}.</p>
    </div>
  );
}

export function EducationScreen({ game, run }) {
  const p = game.player;
  return (
    <section className="screen-education">
      <header className="screen-head"><small>STUDY</small><h2>Education</h2><p>Credentials {p.credentials.length}. Courses follow the existing three-session rule.</p></header>
      <div className="item-grid">
        {courses.map(course => {
          const earned = p.credentials.includes(course.credential);
          const enrolled = p.courses.includes(course.id);
          const progress = p.courseProgress[course.id] || 0;
          return (
            <article key={course.id}>
              <strong>{course.name}</strong>
              <span>{course.school} · {formatCurrency(course.cost)}</span>
              <p>{earned ? "Credential earned" : enrolled ? "Session " + progress + "/3" : "Not enrolled"}</p>
              <button onClick={() => run(earned ? { type: "study", energy: 0 } : enrolled ? { type: "study-course", id: course.id } : { type: "course", id: course.id })}>{earned ? "Review" : enrolled ? "Study session" : "Enroll"}</button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function CareerScreen({ game, run }) {
  const p = game.player;
  return (
    <section className="screen-career">
      <header className="screen-head"><small>WORK</small><h2>Career</h2><p>{p.job?.title || "Unemployed"} · {p.experience} days · reputation {p.reputation}</p></header>
      <div className="item-grid">
        {jobs.map(job => (
          <article key={job.id}>
            <strong>{job.title}</strong>
            <span>{job.employer} · skill {job.required}</span>
            <p>{formatCurrency(job.salary)} / day</p>
            <button onClick={() => run({ type: "apply", id: job.id })}>{p.job?.id === job.id ? "Current job" : "Apply"}</button>
          </article>
        ))}
      </div>
    </section>
  );
}
