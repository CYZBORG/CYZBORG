"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Menu, X, ChevronDown, ChevronRight, ChevronLeft, User, Search, ShoppingCart } from "lucide-react";
import { products } from "@/app/products";
import catalog from "@/app/music-data.json";

const EXIT_MS=240;
const SOCIALS=[["Instagram","https://instagram.com/cyzborg","/icons/instagram-pink.svg"],["TikTok","https://tiktok.com/@cyzborg","/icons/tiktok.svg"],["YouTube","https://youtube.com/@CYZBORG.Official","/icons/youtube-red.svg"],["X","https://x.com/cyzborg_","/icons/x.svg"],["Facebook","https://www.facebook.com/cyzborg.official","/icons/facebook-blue.svg"]] as const;

type Item={label:string;href?:string;soon?:boolean;accent?:boolean;children?:Item[]};
type Group={label:string;all?:Item;items:Item[]};

// Short menu names where the full product name doesn't fit.
const MENU_NAME:Record<string,string>={"fitness-front.png":"Strength Dept.","ssmc-front.png":"SSMC"};
// One entry per tee design (the Core tee's two colours share a card), linked to its card in The First Drop.
const teeId=(front:string)=>`tee-${front.replace(/\.png$/,"")}`;
const tees=products.filter((p,i)=>products.findIndex(q=>q.name===p.name)===i)
  .map(p=>({label:MENU_NAME[p.front]??p.name.replace(/ T-Shirt$/,"").replace(/^CYZBORG /,""),front:p.front}));

function groupsFor(base:string):Group[]{return [
  {label:"SHOP",all:{label:"Shop All",href:`${base}#apparel`},items:[
    {label:"T-Shirts",children:tees.map(t=>({label:t.label,href:`${base}#${teeId(t.front)}`}))},
    {label:"Hats",children:[{label:"Callsign Performance Snapback",soon:true},{label:"Operator Performance Snapback",soon:true}]},
    {label:"Hoodies",soon:true},
    {label:"Accessories",soon:true},
  ]},
  {label:"AUDIO",items:[{label:"Latest Release",href:`${base}#latest`,accent:true},{label:"All Releases",href:`${base}#music`},{label:"Fan Favorite",href:`${base}#fan-favorite`}]},
  {label:"TRAIN",items:[{label:"Calorie & Macro Calculator",href:"/calculator"}]},
  {label:"ABOUT",items:[{label:"About CYZBORG",href:`${base}#mission`},{label:"Socials & Contact",href:`${base}#join`},{label:"About Us",soon:true}]},
];}

// Small site search: tees, releases and pages.
function searchIndex(base:string){
  return [
    ...tees.map(t=>({label:t.label,kind:"T-Shirt",href:`${base}#${teeId(t.front)}`})),
    ...(catalog.albums as {titleText:string}[]).map(a=>({label:a.titleText,kind:"Release",href:`${base}#music`})),
    {label:"Calorie & Macro Calculator",kind:"Train",href:"/calculator"},
    {label:"About CYZBORG",kind:"About",href:`${base}#mission`},
    {label:"Socials & Contact",kind:"About",href:`${base}#join`},
    {label:"Get first access",kind:"Drop 01",href:`${base}#first-access`},
  ];
}

// Shared floating header. On the home page links jump to sections; on other pages they go back home first.
export default function SiteHeader({onHome=true,current}:{onHome?:boolean;current?:"calculator"}){
  const [menu,setMenu]=useState(false),[closing,setClosing]=useState(false),[scrolled,setScrolled]=useState(false);
  const [drop,setDrop]=useState<string|null>(null),[fly,setFly]=useState<string|null>(null);
  const [acc,setAcc]=useState<string|null>(null),[sub,setSub]=useState<string|null>(null);
  const [query,setQuery]=useState("");
  const trigger=useRef<HTMLButtonElement>(null),closeBtn=useRef<HTMLButtonElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const navRef=useRef<HTMLDivElement>(null),searchRef=useRef<HTMLInputElement>(null);
  const base=onHome?"":"/";
  const groups=groupsFor(base);
  const index=useMemo(()=>searchIndex(base),[base]);
  const results=query.trim()?index.filter(r=>r.label.toLowerCase().includes(query.trim().toLowerCase())).slice(0,8):[];
  useEffect(()=>{const update=()=>setScrolled(window.scrollY>2);update();window.addEventListener("scroll",update,{passive:true});return()=>window.removeEventListener("scroll",update);},[]);

  function open(){if(timer.current)clearTimeout(timer.current);setAcc(null);setSub(null);setClosing(false);setMenu(true);}
  function close(returnFocus=true){
    if(!menu)return;
    const done=()=>{setMenu(false);setClosing(false);if(returnFocus)trigger.current?.focus();};
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return done();
    setClosing(true);timer.current=setTimeout(done,EXIT_MS);
  }
  // While the full-screen menu is open: lock page scroll, close on Escape, keep Tab inside it.
  useEffect(()=>{
    if(!menu)return;
    const prior=document.body.style.overflow;document.body.style.overflow="hidden";
    closeBtn.current?.focus();
    const key=(e:KeyboardEvent)=>{
      if(e.key==="Escape")close();
      if(e.key==="Tab"){const items=[...document.querySelectorAll<HTMLElement>(".xmenu a,.xmenu button")];if(!items.length)return;const first=items[0],last=items[items.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
    };
    document.addEventListener("keydown",key);
    return()=>{document.body.style.overflow=prior;document.removeEventListener("keydown",key);};
  },[menu]);// eslint-disable-line react-hooks/exhaustive-deps
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
  // Dropdowns and icon panels: close on Escape or a click outside.
  useEffect(()=>{
    if(!drop)return;
    if(drop==="search")setTimeout(()=>searchRef.current?.focus(),0);
    const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setDrop(null);};
    const click=(e:MouseEvent)=>{if(!navRef.current?.contains(e.target as Node))setDrop(null);};
    document.addEventListener("keydown",key);document.addEventListener("mousedown",click);
    return()=>{document.removeEventListener("keydown",key);document.removeEventListener("mousedown",click);};
  },[drop]);
  const show=(id:string|null)=>{setDrop(id);setFly(null);};
  const toggle=(id:string)=>show(drop===id?null:id);
  const done=(e?:{currentTarget:EventTarget})=>{
    setDrop(null);setQuery("");
    const href=(e?.currentTarget as HTMLAnchorElement|undefined)?.getAttribute?.("href")||"";
    const m=href.match(/#(tee-[\w-]+)$/);
    if(m&&onHome)setTimeout(()=>window.dispatchEvent(new CustomEvent("cyz-open-tee",{detail:m[1]})),0);
    if(onHome&&href.endsWith("#latest"))setTimeout(()=>window.dispatchEvent(new Event("cyz-latest")),0);
  };

  const firstAccess=<a className="hp-btn" href={`${base}#first-access`} onClick={done}>Get first access</a>;
  const icons=<>
    <div className={`hi ${drop==="account"?"is-open":""}`}>
      <button className="header-icon" aria-expanded={drop==="account"} onClick={()=>toggle("account")}><User size={21} aria-hidden="true"/><span>Account</span></button>
      {drop==="account"&&<div className="hp"><p className="hp-title">Accounts open with the store</p><p className="hp-text">Order history and saved details arrive with Drop 01 in January 2027.</p>{firstAccess}</div>}
    </div>
    <div className={`hi ${drop==="search"?"is-open":""}`}>
      <button className="header-icon" aria-expanded={drop==="search"} onClick={()=>toggle("search")}><Search size={21} aria-hidden="true"/><span>Search</span></button>
      {drop==="search"&&<div className="hp hp-search" role="search">
        <label className="sr-only" htmlFor="site-search">Search CYZBORG</label>
        <input id="site-search" ref={searchRef} type="search" placeholder="Search shirts, music, pages" value={query} onChange={e=>setQuery(e.target.value)} autoComplete="off"/>
        {query.trim()&&(results.length?<ul className="hp-results">{results.map(r=><li key={r.kind+r.label}><a href={r.href} onClick={e=>done(e)}><span>{r.label}</span><small>{r.kind}</small></a></li>)}</ul>:<p className="hp-text">No matches for “{query.trim()}”.</p>)}
      </div>}
    </div>
    <div className={`hi ${drop==="cart"?"is-open":""}`}>
      <button className="header-icon" aria-expanded={drop==="cart"} onClick={()=>toggle("cart")}><ShoppingCart size={21} aria-hidden="true"/><span>Cart</span></button>
      {drop==="cart"&&<div className="hp"><p className="hp-title">Your cart is empty</p><p className="hp-text">Drop 01 goes on sale in January 2027. Get first access to shop it before anyone else.</p>{firstAccess}</div>}
    </div>
  </>;

  const home=onHome?"#top":"/";
  return <>
    <header className={`site-header ${scrolled?"is-scrolled":""}`}><div className="shell header-inner">
      <a className="brand header-wordmark" href={home} aria-label="CYZBORG home"><img className="wordmark" src="/wordmark-tight.svg" alt="CYZBORG" /></a>
      <a className="header-helmet" href={home} aria-label="CYZBORG home"><img src="/helmet.svg" alt="" width={226} height={308}/></a>
      <div className="header-right" ref={navRef}>
        <nav className="desktop-nav" aria-label="Primary"><ul className="dd-list">
          {groups.map(g=><li key={g.label} className={`dd ${drop===g.label?"is-open":""}`} onMouseEnter={()=>show(g.label)} onMouseLeave={()=>setDrop(d=>d===g.label?null:d)}>
            <button className="dd-trigger" aria-expanded={drop===g.label} aria-controls={`dd-${g.label}`} onClick={()=>toggle(g.label)}>{g.label}<ChevronDown size={15} aria-hidden="true"/></button>
            {drop===g.label&&<div className="dd-panel" id={`dd-${g.label}`}>
              <ul className="dd-col">
                {g.all&&<li><a className="dd-all" href={g.all.href} onClick={done}>{g.all.label}</a></li>}
                {g.items.map(it=><li key={it.label} onMouseEnter={()=>setFly(it.children?it.label:null)}>
                  {it.children?<button className={`dd-row ${fly===it.label?"is-on":""}`} aria-expanded={fly===it.label} onClick={()=>setFly(f=>f===it.label?null:it.label)}><span>{it.label}</span><ChevronRight size={16} aria-hidden="true"/></button>
                  :it.soon?<span className="dd-row is-soon"><span>{it.label}</span><small>Coming soon</small></span>
                  :<a className={`dd-row${it.accent?" is-accent":""}`} href={it.href} onClick={e=>done(e)} aria-current={it.href==="/calculator"&&current==="calculator"?"page":undefined}><span>{it.label}</span></a>}
                </li>)}
              </ul>
              {g.items.filter(it=>it.children&&fly===it.label).map(it=><ul key={it.label} className="dd-col dd-fly" aria-label={it.label}>
                <li className="dd-fly-head">{it.label}</li>
                {it.children!.map(c=><li key={c.label}>{c.soon?<span className="dd-row is-soon"><span>{c.label}</span><small>Coming soon</small></span>:<a className="dd-row" href={c.href} onClick={e=>done(e)}><span>{c.label}</span></a>}</li>)}
              </ul>)}
            </div>}
          </li>)}
        </ul></nav>
        <div className="header-icons">{icons}</div>
        <button ref={trigger} className="menu-button" onClick={open} aria-label="Open menu" aria-expanded={menu} aria-controls="site-drawer"><Menu/></button>
      </div>
    </div></header>

    {menu&&<nav className={`xmenu ${closing?"is-closing":""}`} id="site-drawer" aria-label="Menu" role="dialog" aria-modal="true">
      <div className="xmenu-top">
        <a className="xmenu-word" href={home} onClick={()=>close(false)} aria-label="CYZBORG home"><img src="/wordmark-tight.svg" alt="CYZBORG"/></a>
        <button ref={closeBtn} className="xmenu-close" onClick={()=>close()} aria-label="Close menu"><X size={30}/></button>
      </div>
      {/* Drill-down menu: main list, then one panel per section (like 1st Phorm), with accordions for T-Shirts / Hats. */}
      {!acc?<div className="mm-panel" key="main">
        <ul className="mm-list">
          {groups.map(g=><li key={g.label}><button className="mm-row" onClick={()=>{setAcc(g.label);setSub(null);}}><span>{g.label}</span><ChevronRight size={18} aria-hidden="true"/></button></li>)}
        </ul>
        <a className="mm-cta" href={`${base}#first-access`} onClick={()=>close(false)}>Get first access</a>
        <div className="mm-social" aria-label="CYZBORG socials">{SOCIALS.map(([n,h,ic])=><a key={n} href={h} target="_blank" rel="noreferrer" aria-label={n}><img src={ic} alt=""/></a>)}</div>
      </div>:groups.filter(g=>g.label===acc).map(g=><div className="mm-panel is-sub" key={g.label}>
        <button className="mm-back" onClick={()=>{setAcc(null);setSub(null);}}><ChevronLeft size={16} aria-hidden="true"/>Main menu</button>
        <p className="mm-title">{g.label}</p>
        {g.all&&<a className="mm-all" href={g.all.href} onClick={()=>close(false)}>{g.all.label}</a>}
        <ul className="mm-list">
          {g.items.map(it=><li key={it.label}>
            {it.children?<>
              <button className={`mm-row ${sub===it.label?"is-on":""}`} aria-expanded={sub===it.label} onClick={()=>setSub(x=>x===it.label?null:it.label)}><span>{it.label}</span><ChevronDown size={18} aria-hidden="true"/></button>
              {sub===it.label&&<ul className="mm-nest">{it.children.map(c=><li key={c.label}>{c.soon?<span className="mm-item is-soon">{c.label}<small>Soon</small></span>:<a className="mm-item" href={c.href} onClick={e=>{close(false);done(e);}}>{c.label}</a>}</li>)}</ul>}
            </>:it.soon?<span className="mm-row is-soon"><span>{it.label}</span><small>Soon</small></span>
            :<a className={`mm-row${it.accent?" is-accent":""}`} href={it.href} onClick={e=>{close(false);done(e);}} aria-current={it.href==="/calculator"&&current==="calculator"?"page":undefined}><span>{it.label}</span></a>}
          </li>)}
        </ul>
      </div>)}
    </nav>}
  </>;
}
