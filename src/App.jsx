import {useEffect,useMemo,useState} from "react";
import {Activity,BookOpen,BriefcaseBusiness,CalendarDays,Coins,Compass,Crown,Flame,Heart,House,Map,ScrollText,Shield,Sparkles,Star,Users,WandSparkles,Zap,ShoppingBag,GraduationCap,Building2,Globe2,Save,RotateCcw,Clock,ChevronRight,Leaf,UserRound,Landmark} from "lucide-react";
import {freshGame,act,saveGame,loadGame,resetGame,dateLabel,courses,jobs,spells,locations,exportSave,importSave,events,trainingInstructors,swordStyles,sparringOpponents} from "./game/engine.js";
import { availableChildhoodDecisions } from "./game/reincarnation.js";
import { createBirth } from "./game/reincarnation.js";
import { canLearn } from "./game/spells.js";
import { SPELL_CATALOG } from "./game/spells.js";
import { effectiveCost } from "./game/spell-effects.js";
import {formatCurrency,BUSINESS_CATALOG,BUSINESS_LIMIT} from "./game/economy.js";
import {PROPERTY_CATALOG} from "./game/housing.js";
import {currentAccount,subscribeToAccount} from "./services/account-service.js";
import {goodsCatalog} from "./game/living-ledger.js";
import AccountFeedback from "./components/AccountFeedback.jsx";
import { WorldMap } from "./components/WorldMap.jsx";
import { ProfileScreen, DungeonScreen, InventoryScreen, JournalScreen } from "./components/Screens.jsx";
import { MonthlyScreen, MagicScreen, CombatScreen, SocialScreen, EconomyScreen, BusinessScreen, AccountScreen, EducationScreen, CareerScreen, BirthPreview } from "./components/PriorityScreens.jsx";
import { LifeScreen, WorldScreen } from "./components/LifeWorld.jsx";
const nav=[["overview","Overview",House],["profile","Profile",UserRound],["life","Life & Skills",Activity],["education","Education",BookOpen],["career","Career",BriefcaseBusiness],["magic","Combat & Magic",WandSparkles],["world","World & Travel",Compass],["map","World Map",Map],["dungeons","Dungeons",Shield],["social","People & Groups",Users],["economy","Economy",Coins],["business","Business & Property",Building2],["inventory","Inventory",ShoppingBag],["history","Chronicle",ScrollText],["account","Account & Feedback",UserRound]];
const label=id=>nav.find(x=>x[0]===id)?.[1]||"Overview";
const screenCopy={
 overview:"Your life, your standing, and the month ahead.",
 life:"Childhood, skills, and the choices that shape you.",
 education:"Study, courses, and the path to a trade.",
 career:"Work, wages, and reputation.",
 magic:"Mana, spells, swordsmanship, and combat.",
 world:"Kingdoms, cities, and licensed travel.",
 social:"People, guilds, and organizations.",
 economy:"Markets, exchange, and credit.",
 business:"Businesses, properties, and upkeep.",
 history:"The chronicle of your life and the world.",
 account:"Saves, account, and feedback."
};
function Stat({name,value,icon:Icon}){return <div className="stat-card"><div className="stat-label">{name}<Icon size={16}/></div><strong>{value}</strong></div>}
function Panel({title,icon:Icon,children,extra}){return <section className="panel"><div className="panel-title"><div><small>EVERREALM SYSTEM</small><h3>{title}</h3></div>{extra||<Icon size={19}/>}</div>{children}</section>}
function ActionCard({title,text,button,onClick,icon:Icon,meta}){return <article className="action-card"><div className="action-icon"><Icon size={18}/></div>{meta&&<small className="card-meta">{meta}</small>}<h4>{title}</h4><p>{text}</p><button onClick={onClick}>{button}<ChevronRight size={14}/></button></article>}
function formatClock(minutes){const hour=Math.floor(minutes/60),minute=minutes%60;return (hour%12||12)+":"+String(minute).padStart(2,"0")+" "+(hour>=12?"PM":"AM")}
function App(){const [game,setGame]=useState(()=>loadGame()||freshGame());const [active,setActive]=useState("overview");const [message,setMessage]=useState("Welcome to Everrealm. Your story is yours to shape.");const [setup,setSetup]=useState(!loadGame());const [name,setName]=useState("Arielle Veyne");const [pronouns,setPronouns]=useState("they/them");const [saving,setSaving]=useState("Local save ready");const [authUser,setAuthUser]=useState(null);const [mobileMore,setMobileMore]=useState(false);const p=game.player;const title=label(active);const portrait=(p.name||"ER").slice(0,1).toUpperCase();
useEffect(()=>{if(game.settings.autosave){setSaving(saveGame(game)?"Saved on this device":"Save failed. Export your save before leaving.")}},[game]);
useEffect(()=>{let active=true;currentAccount().then(session=>{if(active)setAuthUser(session?.user||null)}).catch(()=>{});const unsubscribe=subscribeToAccount(session=>{if(active)setAuthUser(session?.user||null)});return()=>{active=false;unsubscribe();};},[]);
const run=(action)=>{const r=act(game,action);if(r.ok){setGame(r.state);setMessage(r.message)}else setMessage(r.message)};
const money=useMemo(()=>formatCurrency(p.money),[p.money]);const ownedBusinesses=Array.isArray(p.businesses)?p.businesses:(p.business?[p.business]:[]);const housing=p.housing||{homeId:null,rentalHome:null,ownedProperties:[],rentPaidTotal:0,rentIncomeTotal:0,upkeepTotal:0,arrears:0};const leasedTenantIds=new Set((housing.ownedProperties||[]).filter(property=>property.occupantId).map(property=>property.occupantId));const eligibleTenants=game.world.npcs.filter(npc=>!npc.canonProtected&&npc.loreStatus!=="canon-approved"&&!leasedTenantIds.has(npc.id)&&(npc.household?.cash??npc.wealth??0)>=7).slice(0,4);const businessMarket=p.business?game.world.livingLedger.kingdoms[p.business.regionId||"vaeldorn"]:null;const businessReserve=p.business?p.business.fixedCosts+p.business.dailyWages+p.business.unitCost*2:0;const businessDrawAvailable=p.business?Math.max(0,p.business.cash-businessReserve):0;
const start=()=>{const s=freshGame({name,pronouns});setGame(s);setSetup(false);setMessage("A child is born in "+s.player.location+".");saveGame(s)};
const restart=()=>{if(confirm("Start a new life? This replaces your current local save.")){setGame(resetGame());setSetup(true);setName("Arielle Veyne");setMessage("Create your new character.")}};
const navButton=(item)=>{const Icon=item[2];return <button key={item[0]} className={active===item[0]?"nav-item active":"nav-item"} onClick={()=>setActive(item[0])}><Icon size={16}/>{item[1]}</button>};
const skillRows=Object.entries(p.skills).map(([k,v])=><div className="skill-row" key={k}><span>{k[0].toUpperCase()+k.slice(1)}</span><div className="bar"><i style={{width:Math.min(100,v*10)+"%"}}/></div><b>Lv. {v}</b></div>);
return <div className="app-shell"><aside className="sidebar"><div className="brand"><div className="brand-mark"><Crown size={22}/></div><div><strong className="brand-name">EVERREALM</strong><small className="brand-sub">A LIVING WORLD</small></div></div><div className="realm-label">YOUR LIFE</div><nav>{nav.map(navButton)}</nav><div className="side-bottom"><div><Clock size={15}/>{dateLabel(game)} · {formatClock(p.timeOfDay)}</div><small>FANTASY LIFE SIM · PRE-ALPHA</small></div></aside>
<main className="main-area"><header className="topbar"><div className="breadcrumb">VAELDORN <ChevronRight size={13}/><span>{title.toUpperCase()}</span></div><div className="top-actions"><button className="account-cta" onClick={()=>setActive("account")}><UserRound size={16}/> <span>{authUser?(authUser.email?.split("@")[0]||"My account"):"Sign up / Sign in"}</span></button><span className="world-status"><i/> SIMULATION ACTIVE</span><button className="icon-button" title="Save now" onClick={()=>{saveGame(game);setSaving("Saved on this device")}}><Save size={16}/></button><div className="avatar">{p.name.slice(0,2).toUpperCase()}</div></div></header>
<div className="page-content"><section className="welcome-row"><div><div className="eyebrow"><Sparkles size={13}/> EVERREALM · A LIVING FANTASY LIFE</div><h1>{title}</h1><p className="muted">{screenCopy[active]||"Live inside a world that remembers you."}</p></div><div className="time-actions"><button className="primary-button" disabled={!!game.world.pendingEvent} onClick={()=>run({type:"advance-month",energy:0})}><CalendarDays size={15}/> Advance month</button></div></section>
<section className="profile-banner"><div className="portrait" aria-hidden="true">{portrait}</div><div><strong>{p.name}</strong><p className="panel-copy">{p.occupation} · age {p.age} · {p.location}</p></div><div className="avatar">{money}</div></section><section className="stats-grid"><Stat name="HEALTH" value={p.health+"%"} icon={Heart}/><Stat name="ENERGY" value={p.energy+"%"} icon={Zap}/><Stat name="MOOD" value={p.mood+"%"} icon={Star}/><Stat name="WALLET" value={money} icon={Coins}/></section>
{active==="life"&&<LifeScreen game={game} run={run}/>}
{active==="world"&&<WorldScreen game={game} run={run} locations={locations}/>}
{active==="education"&&<EducationScreen game={game} run={run}/>}
{active==="career"&&<CareerScreen game={game} run={run}/>}
{active==="life"&&p.age<16&&<Panel title="Childhood" icon={Activity}><p className="panel-copy">Life stage: {p.stage}. Age {p.age}. Birthplace: {p.location}. Family standing: {p.family?.standing||"unknown"}.</p><p className="panel-copy">Choices change a skill and a trait. They do not lock a career.</p>{availableChildhoodDecisions(p).map(choice=><div className="listing" key={choice.id}><div><strong>{choice.id}</strong><small>{choice.text}</small></div><button onClick={()=>run({type:"childhood-decision",id:choice.id})}>Choose</button></div>)}{!availableChildhoodDecisions(p).length&&<p className="panel-copy">No childhood decision is open at this age.</p>}<button onClick={()=>run({type:"childhood-month"})}>Quiet month at home</button></Panel>}

{active==="profile"&&<ProfileScreen player={p}/>}
{active==="overview"&&<MonthlyScreen game={game} run={run} setActive={setActive}/>}
{active==="magic"&&<><MagicScreen game={game} run={run}/><CombatScreen game={game} run={run}/></>}
{active==="social"&&<SocialScreen game={game} run={run}/>}
{active==="economy"&&<EconomyScreen game={game} run={run} money={money}/>}
{active==="business"&&<BusinessScreen game={game} run={run}/>}
{active==="account"&&<AccountScreen game={game} authUser={authUser} onCloudLoad={cloud=>{setGame(cloud);saveGame(cloud);setMessage("Cloud save loaded to this browser.")}} onOwnerCheat={cloud=>{setGame(cloud);saveGame(cloud);setMessage("Owner cheat applied. Save updated.")}}/>}
{active==="map"&&<WorldMap game={game} onTravel={id=>run({type:"travel",id})}/>}
{active==="dungeons"&&<DungeonScreen game={game} run={run}/>}
{active==="inventory"&&<InventoryScreen player={p}/>}
{active==="history"&&<JournalScreen game={game}/>}
{game.world.pendingEvent&&(()=>{const event=events.find(item=>item.id===game.world.pendingEvent);return event&&<section className="event-modal"><div className="event-card"><small>A CHOICE IS REQUIRED</small><h3>{event.title}</h3><p>{event.text}</p><div className="event-choices">{event.choices.map(choice=><button key={choice.label} onClick={()=>run({type:"event",choice:choice.label,energy:0})}><strong>{choice.label}</strong><span>This choice uses the existing event effect.</span></button>)}</div></div></section>})()}
<div className="result-banner" role="status"><strong>Result</strong><span>{message}</span><small>{saving}</small></div><div className="settings-row"><span>{authUser?"Local save · cloud life slots available in Account":"Local save · sign in to enable cloud life slots"}</span><div className="save-tools"><button onClick={()=>{const blob=new Blob([exportSave(game)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="everrealm-save.json";a.click();URL.revokeObjectURL(url);setSaving("Save exported")}}><Save size={13}/> Export save</button><label className="import-button">Import save<input type="file" accept="application/json,.json" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;try{const imported=importSave(await file.text());setGame(imported);saveGame(imported);setSaving("Imported and saved");setMessage("Your saved life was restored.")}catch{setMessage("Import failed. The file is invalid or incompatible.")}e.target.value=""}}/></label><button onClick={restart}><RotateCcw size={13}/> New character</button></div></div></div><nav className="mobile-nav" aria-label="Mobile">{nav.slice(0,4).map(([id,label,Icon])=><button key={id} className={active===id?"active":""} onClick={()=>{setActive(id);setMobileMore(false)}}><Icon size={16}/>{label}</button>)}<button className={mobileMore?"active":""} onClick={()=>setMobileMore(open=>!open)}><Users size={16}/>More</button></nav>
{mobileMore&&<div className="mobile-sheet"><button className="sheet-close" onClick={()=>setMobileMore(false)}>Close</button>{nav.map(([id,label,Icon])=><button key={id} className={active===id?"active":""} onClick={()=>{setActive(id);setMobileMore(false)}}><Icon size={16}/>{label}</button>)}</div>}</main>
{setup&&<div className="setup-overlay"><form className="setup-card" onSubmit={e=>{e.preventDefault();start()}}><BirthPreview name={name}/><label>Given name<input value={name} onChange={e=>setName(e.target.value)} maxLength={32} required/></label><label>Pronouns<select value={pronouns} onChange={e=>setPronouns(e.target.value)}><option>they/them</option><option>she/her</option><option>he/him</option></select></label><button className="primary-button" type="submit">Be born <ChevronRight size={15}/></button></form></div>}</div>}
export default App;
