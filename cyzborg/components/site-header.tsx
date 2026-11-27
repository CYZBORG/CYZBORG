"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Menu, X, ArrowLeft, ChevronDown, Bell } from "lucide-react";
import BrandHelp from "@/components/brand-help";

const EXIT_MS=240;
// Seasonal frost on the header for the Cold Season release. Set to false to turn it off.
const COLD_SEASON=true;

type Item={label:string;href?:string;soon?:boolean};
type Group={label:string;note?:string;items:Item[]};
function groupsFor(base:string):Group[]{return [
  {label:"SHOP",note:"Drop 01 · January 2027",items:[{label:"Drop 01: all shirts",href:`${base}#apparel`},{label:"Standard Issue",href:`${base}#apparel`},{label:"CYZBORG Athletics",href:`${base}#apparel`},{label:"Hats",soon:true},{label:"Get first access",href:`${base}#first-access`}]},
  {label:"AUDIO",items:[{label:"Latest release",href:`${base}#music`},{label:"All releases",href:`${base}#music`},{label:"Fan favorite",href:`${base}#fan-favorite`}]},
  {label:"TRAIN",items:[{label:"Calorie & Macro Calculator",href:"/calculator"},{label:"The System",href:`${base}#mission`}]},
  {label:"ABOUT",items:[{label:"Origin",soon:true},{label:"The Augmented Athlete",href:`${base}#mission`},{label:"Socials & Contact",href:`${base}#join`}]},
];}

// Shared floating header. On the home page links jump to sections; on other pages they go back home first.
export default function SiteHeader({onHome=true,current}:{onHome?:boolean;current?:"calculator"}){
  const [drop,setDrop]=useState<string|null>(null),[acc,setAcc]=useState<string|null>("SHOP");
  const navRef=useRef<HTMLElement>(null);
  const [menu,setMenu]=useState(false),[closing,setClosing]=useState(false),[scrolled,setScrolled]=useState(false),[help,setHelp]=useState(false);
  const trigger=useRef<HTMLButtonElement>(null),closeBtn=useRef<HTMLButtonElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const base=onHome?"":"/";
  useEffect(()=>{const update=()=>setScrolled(window.scrollY>2);update();window.addEventListener("scroll",update,{passive:true});return()=>window.removeEventListener("scroll",update);},[]);

  function open(){if(timer.current)clearTimeout(timer.current);setClosing(false);setMenu(true);}
  function close(returnFocus=true){
    if(!menu)return;
    const done=()=>{setMenu(false);setClosing(false);if(returnFocus)trigger.current?.focus();};
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return done();
    setClosing(true);timer.current=setTimeout(done,EXIT_MS);
  }
  // While the drawer is open: lock page scroll, close on Escape, keep Tab inside the drawer.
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
  // Desktop dropdowns: close on Escape or a click outside the nav.
  useEffect(()=>{
    if(!drop)return;
    const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setDrop(null);};
    const click=(e:MouseEvent)=>{if(!navRef.current?.contains(e.target as Node))setDrop(null);};
    document.addEventListener("keydown",key);document.addEventListener("mousedown",click);
    return()=>{document.removeEventListener("keydown",key);document.removeEventListener("mousedown",click);};
  },[drop]);
  const groups=groupsFor(base);

  const home=onHome?"#top":"/";
  return <>
    <header className={`site-header ${scrolled?"is-scrolled":""} ${COLD_SEASON?"is-cold":""}`}><div className="shell header-inner">
      <a className="brand header-wordmark" href={home} aria-label="CYZBORG home"><img className="wordmark" src="/wordmark-tight.svg" alt="CYZBORG" /></a>
      <a className="header-helmet" href={home} aria-label="CYZBORG home"><img src="/helmet.svg" alt="" width={226} height={308}/></a>
      {!onHome?<a className="header-home" href="/"><ArrowLeft size={18} aria-hidden="true"/><span><span className="header-home-long">BACK TO </span>HOME</span></a>:<>
      <nav className="desktop-nav" aria-label="Primary" ref={navRef}><ul className="dd-list">
        {groups.map(g=><li key={g.label} className={`dd ${drop===g.label?"is-open":""}`} onMouseEnter={()=>setDrop(g.label)} onMouseLeave={()=>setDrop(d=>d===g.label?null:d)}>
          <button className="dd-trigger" aria-expanded={drop===g.label} aria-controls={`dd-${g.label}`} onClick={()=>setDrop(d=>d===g.label?null:g.label)}>{g.label}<ChevronDown size={15} aria-hidden="true"/></button>
          <div className="dd-panel" id={`dd-${g.label}`} hidden={drop!==g.label}>
            {g.note&&<p className="dd-note">{g.note}</p>}
            <ul>{g.items.map(it=><li key={it.label}>{it.soon?<span className="dd-item is-soon">{it.label}<small>SOON</small></span>:<a className="dd-item" href={it.href} onClick={()=>setDrop(null)} aria-current={it.href==="/calculator"&&current==="calculator"?"page":undefined}>{it.label}</a>}</li>)}</ul>
          </div>
        </li>)}
      </ul></nav>
      <a className="header-icon" href={`${base}#first-access`}><Bell size={20} aria-hidden="true"/><span>Drop alerts</span></a>
      <button className="header-cta" onClick={()=>setHelp(true)}>SHARE YOUR INPUT</button>
      <button ref={trigger} className="menu-button" onClick={open} aria-label="Open menu" aria-expanded={menu} aria-controls="site-drawer"><Menu/></button></>}
    </div></header>

    {menu&&<nav className={`xmenu ${closing?"is-closing":""}`} id="site-drawer" aria-label="Menu" role="dialog" aria-modal="true">
      <div className="xmenu-top">
        <a className="xmenu-word" href={home} onClick={()=>close(false)} aria-label="CYZBORG home"><img src="/wordmark-tight.svg" alt="CYZBORG"/></a>
        <button ref={closeBtn} className="xmenu-close" onClick={()=>close()} aria-label="Close menu"><X size={30}/></button>
      </div>
      <ul className="xmenu-links xmenu-groups">
        {groups.map((g,i)=><li key={g.label} style={{"--i":i} as CSSProperties} className={acc===g.label?"is-open":""}>
          <button className="xmenu-link xmenu-group" aria-expanded={acc===g.label} aria-controls={`acc-${g.label}`} onClick={()=>setAcc(a=>a===g.label?null:g.label)}>{g.label}<ChevronDown className="xmenu-chev" aria-hidden="true"/></button>
          {acc===g.label&&<ul className="xmenu-sub" id={`acc-${g.label}`}>
            {g.note&&<li className="xmenu-note">{g.note}</li>}
            {g.items.map(it=><li key={it.label}>{it.soon?<span className="xmenu-subitem is-soon">{it.label}<small>SOON</small></span>:<a className="xmenu-subitem" href={it.href} onClick={()=>close(false)} aria-current={it.href==="/calculator"&&current==="calculator"?"page":undefined}>{it.label}</a>}</li>)}
          </ul>}
        </li>)}
      </ul>
      <div className="xmenu-foot">
        <a className="xmenu-btn is-primary" href={`${base}#first-access`} onClick={()=>close(false)}>GET FIRST ACCESS</a>
        <button className="xmenu-btn" onClick={()=>{close(false);setHelp(true);}}>SHARE YOUR INPUT</button>
      </div>
    </nav>}
    {help&&<BrandHelp onClose={()=>setHelp(false)}/>}
  </>;
}
