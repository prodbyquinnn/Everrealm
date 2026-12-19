import { useMemo, useState } from 'react';
import {
  Activity, BookOpen, BriefcaseBusiness, CalendarDays, ChevronRight,
  Coins, Compass, Crown, Flame, Gem, Heart, House, Map, Moon,
  ScrollText, Shield, Sparkles, Star, Users, WandSparkles, Zap
} from 'lucide-react';

const initialCharacter = {
  name: 'Arielle Veyne', age: 16, year: 1042, season: 'Autumn',
  location: 'Asterfall', gold: 24, silver: 18, bronze: 42,
  health: 94, energy: 82, focus: 76, reputation: 12,
  education: 'First-year apprentice', magic: 'Unawakened',
  occupation: 'Student', traits: ['Curious', 'Determined', 'Observant']
};

const navItems = [
  { id: 'overview', label: 'Overview', icon: House },
  { id: 'life', label: 'My Life', icon: Heart },
  { id: 'education', label: 'Education', icon: BookOpen },
  { id: 'career', label: 'Career', icon: BriefcaseBusiness },
  { id: 'magic', label: 'Magic', icon: WandSparkles },
  { id: 'world', label: 'World', icon: Compass },
  { id: 'social', label: 'Social', icon: Users },
  { id: 'economy', label: 'Economy', icon: Coins },
  { id: 'history', label: 'Chronicle', icon: ScrollText }
];

const events = [
  { tag: 'OPPORTUNITY', title: 'A notice from the Academy', text: 'The Asterfall Academy is accepting applications for its winter study circle.', action: 'Review opportunity', icon: BookOpen },
  { tag: 'WORLD NEWS', title: 'A new merchant has arrived', text: 'A travelling glassworker has opened a small stall near the eastern market.', action: 'Visit the market', icon: Coins },
  { tag: 'PERSONAL', title: 'A quiet afternoon', text: 'You have a little time to invest in a skill, rest, or catch up with someone.', action: 'Choose an activity', icon: Sparkles }
];

function Stat({ label, value, icon: Icon, tone = '' }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><Icon size={16} className={tone} /></div><strong>{value}</strong></div>;
}

function App() {
  const [character, setCharacter] = useState(initialCharacter);
  const [active, setActive] = useState('overview');
  const [notice, setNotice] = useState('Welcome to Asterfall. Your next chapter is yours to shape.');
  const [activityCount, setActivityCount] = useState(0);

  const dateLabel = useMemo(() => `${character.season}, Year ${character.year}`, [character]);
  const advanceYear = () => {
    setCharacter(c => ({ ...c, age: c.age + 1, year: c.year + 1, season: 'Spring', energy: 100, health: Math.min(100, c.health + 3) }));
    setNotice('A new year begins. Your story continues, and the world moves with it.');
  };
  const doActivity = (label) => {
    setActivityCount(n => n + 1);
    setCharacter(c => ({ ...c, energy: Math.max(10, c.energy - 8), focus: Math.min(100, c.focus + 3) }));
    setNotice(`${label}: time well spent. Your choices will shape the life ahead.`);
  };

  const title = navItems.find(n => n.id === active)?.label || 'Overview';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Crown size={21}/></div><div><div className="brand-name">EVERREALM</div><div className="brand-sub">A LIVING WORLD</div></div></div>
        <div className="realm-label">YOUR REALM</div>
        <nav>{navItems.map(item => <button key={item.id} className={active === item.id ? 'nav-item active' : 'nav-item'} onClick={() => setActive(item.id)}><item.icon size={17}/><span>{item.label}</span>{active === item.id && <span className="nav-dot"/>}</button>)}</nav>
        <div className="sidebar-bottom"><div className="season-mark"><Moon size={15}/><span>{dateLabel}</span></div><div className="version-label">EVERREALM · REBUILD PREVIEW</div></div>
      </aside>

      <main className="main-area">
        <header className="topbar"><div className="breadcrumb">ASTERFALL <ChevronRight size={13}/> <span>{title.toUpperCase()}</span></div><div className="top-actions"><span className="world-status"><i/> WORLD ACTIVE</span><div className="avatar">AV</div></div></header>
        <div className="page-content">
          <section className="welcome-row"><div><div className="eyebrow"><Sparkles size={13}/> YOUR STORY, UNWRITTEN</div><h1>{active === 'overview' ? 'A new chapter awaits.' : title}</h1><p className="muted">{active === 'overview' ? 'The world is moving. Find your place in it.' : `Explore your ${title.toLowerCase()} and decide what comes next.`}</p></div><button className="primary-button" onClick={advanceYear}><CalendarDays size={16}/> Advance year <ChevronRight size={15}/></button></section>

          <section className="profile-banner">
            <div className="profile-art"><div className="sigil"><Crown size={42}/></div><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/></div>
            <div className="profile-info"><div className="eyebrow">YOUR CHARACTER</div><h2>{character.name}</h2><div className="profile-meta"><span><CalendarDays size={14}/> Age {character.age}</span><span><Map size={14}/> {character.location}</span><span><Star size={14}/> {character.occupation}</span></div><div className="trait-list">{character.traits.map(t => <span key={t}>{t}</span>)}</div></div>
            <div className="profile-rank"><span>REPUTATION</span><strong>{character.reputation}</strong><small>Known in Asterfall</small></div>
          </section>

          <section className="stats-grid">
            <Stat label="HEALTH" value={`${character.health}%`} icon={Heart} tone="rose"/>
            <Stat label="ENERGY" value={`${character.energy}%`} icon={Zap} tone="gold"/>
            <Stat label="FOCUS" value={`${character.focus}%`} icon={Activity} tone="violet"/>
            <Stat label="WEALTH" value={`${character.gold}g ${character.silver}s`} icon={Coins} tone="gold"/>
          </section>

          {active === 'overview' ? <>
            <div className="section-heading"><div><div className="eyebrow">THE WORLD DOESN'T WAIT</div><h3>What's happening</h3></div><button className="text-button" onClick={() => setActive('world')}>Explore world <ChevronRight size={14}/></button></div>
            <section className="event-grid">{events.map((event, i) => <article className="event-card" key={event.title}><div className="event-icon"><event.icon size={18}/></div><div className="event-tag">{event.tag}</div><h4>{event.title}</h4><p>{event.text}</p><button className="card-action" onClick={() => doActivity(event.action)}>{event.action}<ChevronRight size={14}/></button></article>)}</section>
            <div className="lower-grid"><section className="panel"><div className="panel-heading"><div><div className="eyebrow">YOUR PATH</div><h3>Life at a glance</h3></div><Activity size={17}/></div><div className="path-row"><span className="path-icon"><BookOpen size={17}/></span><div><strong>Education</strong><small>{character.education}</small></div><span className="path-status">IN PROGRESS</span></div><div className="path-row"><span className="path-icon"><Flame size={17}/></span><div><strong>Magic</strong><small>{character.magic}</small></div><span className="path-status quiet">UNDISCOVERED</span></div><div className="path-row"><span className="path-icon"><BriefcaseBusiness size={17}/></span><div><strong>Career</strong><small>{character.occupation}</small></div><span className="path-status quiet">OPEN PATH</span></div></section>
            <section className="panel chronicle"><div className="panel-heading"><div><div className="eyebrow">RECENT MOMENTS</div><h3>Your chronicle</h3></div><ScrollText size={17}/></div><div className="chronicle-entry"><span className="timeline-dot"/><div><small>{dateLabel}</small><p>{notice}</p></div></div><div className="chronicle-entry"><span className="timeline-dot muted-dot"/><div><small>THE BEGINNING</small><p>Your story in Asterfall begins. Many paths remain open.</p></div></div><div className="chronicle-footer">{activityCount} actions taken this session</div></section></div>
          </> : <section className="panel section-placeholder"><div className="placeholder-icon"><Gem size={27}/></div><div className="eyebrow">{title.toUpperCase()} SYSTEM</div><h3>Your {title.toLowerCase()} starts here.</h3><p>This section is part of the Everrealm rebuild foundation. Its full gameplay systems will be added in upcoming development phases.</p><div className="placeholder-actions"><button className="secondary-button" onClick={() => doActivity(`Explored ${title}`)}><Sparkles size={15}/> Explore this path</button><button className="secondary-button" onClick={() => setActive('overview')}>Return to overview</button></div></section>}

          <div className="notice-bar"><Shield size={15}/><span>{notice}</span><span className="notice-right">AUTOSAVE PREVIEW</span></div>
        </div>
        <footer className="footer"><span>EVERREALM</span><span>BUILDING A WORLD, ONE STORY AT A TIME</span><span>PRE-ALPHA</span></footer>
      </main>
    </div>
  );
}

export default App;