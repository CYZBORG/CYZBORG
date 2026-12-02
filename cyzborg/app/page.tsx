"use client";

import { FormEvent, useEffect, useRef, useState, type CSSProperties } from "react";
import { Play, Mail, Check, LoaderCircle, ArrowUpRight, Maximize2 } from "lucide-react";

import Music from "@/components/music";
import Mission from "@/components/mission";
import ProductViewer from "@/components/product-viewer";
import SiteHeader from "@/components/site-header";
import { products } from "@/app/products";
import OwnerLink from "@/components/owner-link";
import HeroSlogan from "@/components/hero-slogan";
import { AudioDockProvider } from "@/components/audio-dock";
import { useSiteMotion } from "@/components/site-motion";



function Brand() {return <><img className="helmet" src="/helmet.svg" alt="" /><img className="wordmark" src="/wordmark-tight.svg" alt="CYZBORG" /></>;}
// Shows the back first for designs whose graphic lives on the back; the viewer shows both sides.
const BACK_FIRST=["mbfhm-front.png","ssmc-front.png","core-olive-front.png"];
// Lineup card: a numbered spec plate. Coloured tees glow in their own colour, black tees glow Nitro.
// Grid slots: colourways of the same tee that sit next to each other share one stacked card. Numbers follow products order.
const slots=products.reduce<{product:typeof products[number];no:string}[][]>((acc,product,i)=>{
  const item={product,no:String(i+1).padStart(2,"0")},prev=acc[acc.length-1];
  if(prev&&prev[0].product.name===product.name)prev.push(item);else acc.push([item]);
  return acc;
},[]);
// Opens a card's detail view when the URL points at it (#tee-<front>), e.g. from the Shop menu.
function useOpenFromHash(id:string,open:()=>void){
  useEffect(()=>{
    const check=()=>{if(location.hash==="#"+id)open();};
    const direct=(e:Event)=>{if((e as CustomEvent).detail===id)open();};
    check();window.addEventListener("hashchange",check);window.addEventListener("cyz-open-tee",direct);
    return()=>{window.removeEventListener("hashchange",check);window.removeEventListener("cyz-open-tee",direct);};
  },[id]);// eslint-disable-line react-hooks/exhaustive-deps
}
function Product({product,index,no}: {product:typeof products[number];index:number;no:string}) {
  const [open,setOpen]=useState(false);
  useOpenFromHash(`tee-${product.front.replace(/\.png$/,"")}`,()=>setOpen(true));
  const back=BACK_FIRST.includes(product.front);
  const lead=back?product.back:product.front;
  const dark=product.color==="Black";
  return <article id={`tee-${product.front.replace(/\.png$/,"")}`} className={`drop-card ${dark?"is-black":"is-colour"}`} style={{"--i":index,"--tint":product.tint} as CSSProperties}>
    <button className="drop-media" onClick={()=>setOpen(true)} aria-label={`View front and back of ${product.name}, ${product.color}, larger`}>
      <span className="drop-no" aria-hidden="true">{no}</span>
      <span className="drop-tag" aria-hidden="true"><b>{no}</b>{product.dept}</span>
      <img className="drop-a" src={`/${lead}`} alt={`${product.color} ${product.name}, ${back?"back":"front"}`} loading="lazy"/>
      <span className="drop-flip" aria-hidden="true">View details</span>
      <span className="drop-zoom" aria-hidden="true"><Maximize2 size={17}/></span>
    </button>
    <div className="drop-info"><h3>{product.name}</h3><p className="drop-colour">{product.color}</p></div>
    {open&&<ProductViewer product={product} lead={back?"back":"front"} onClose={()=>setOpen(false)}/>}
  </article>;
}
// Two colourways of one tee in a single stacked card (Core tee 01 Black + 02 Heather Olive).
// The lead tee sits in front; tapping a colour brings that tee forward.
function StackCard({items,index}: {items:{product:typeof products[number];no:string}[];index:number}) {
  const [front,setFront]=useState(0),[open,setOpen]=useState(false);
  const lead=items[front].product, first=items[0], last=items[items.length-1];
  useOpenFromHash(`tee-${first.product.front.replace(/\.png$/,"")}`,()=>{setFront(0);setOpen(true);});
  return <article id={`tee-${first.product.front.replace(/\.png$/,"")}`} className="drop-card is-stack" style={{"--i":index,"--tint":items[1].product.tint} as CSSProperties}>
    <button className="drop-media" onClick={()=>setOpen(true)} aria-label={`View front and back of ${lead.name}, ${lead.color}, larger`}>
      <span className="drop-no" aria-hidden="true">{first.no}<small>/{last.no}</small></span>
      <span className="drop-tag" aria-hidden="true"><b>{first.no}/{last.no}</b>{lead.dept}</span>
      {items.map(({product},k)=><img key={product.front} className={`stack-tee${k===front?" is-front":""}`} data-pos={k} src={`/${product.front}`} alt={k===front?`${product.color} ${product.name}, front`:""} aria-hidden={k!==front} loading="lazy"/>)}
      <span className="drop-flip" aria-hidden="true">{items.length} colours · View details</span>
      <span className="drop-zoom" aria-hidden="true"><Maximize2 size={17}/></span>
    </button>
    <div className="drop-info"><h3>{lead.name}</h3>
      <div className="stack-colours">{items.map(({product,no},k)=><div key={product.front} className={`stack-colour${k===front?" is-front":""}`}>
        <button type="button" className="drop-colour" aria-pressed={k===front} onClick={()=>setFront(k)}><b>{no}</b>{product.color}</button>
      </div>)}</div>
    </div>
    {open&&<ProductViewer product={lead} variants={items.map(x=>x.product)} lead={BACK_FIRST.includes(lead.front)?"back":"front"} onClose={()=>setOpen(false)} onColour={setFront}/>}
  </article>;
}
function Collection(){
  return <section id="apparel" className="collection"><img className="collection-brand-art" src="/helmet.svg" alt="" aria-hidden="true" loading="lazy"/><img className="collection-z-art" src="/z-mark.svg" alt="" aria-hidden="true" loading="lazy"/><div className="shell"><div className="section-heading drop-heading"><div><h2><span className="brand-blue">THE</span> FIRST <span className="brand-copper">DROP</span></h2><p className="collection-date drop-date">COLLECTION PREVIEW (CONCEPTS) <span>/</span> EARLY 2027</p></div><p className="drop-count" aria-hidden="true"><b>{String(products.length).padStart(2,"0")}</b> TEES<br/>DROP 1</p></div><div className="drop-grid drop-lineup">{slots.map((s,i)=>s.length>1?<StackCard key={s[0].product.front} items={s} index={i}/>:<Product key={s[0].product.front} product={s[0].product} index={i} no={s[0].no}/>)}</div></div></section>;
}
export default function Home(){
  const [email,setEmail]=useState("");
  const pageRef=useRef<HTMLElement>(null);
  useSiteMotion(pageRef);
  const [state,setState]=useState<"idle"|"saving"|"success"|"error">("idle");
  async function subscribe(e:FormEvent<HTMLFormElement>){
    e.preventDefault();setState("saving");
    try {const res=await fetch("/api/subscribe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email})});if(!res.ok)throw new Error();setState("success");}catch{setState("error");}
  }
  return <AudioDockProvider><main id="top" ref={pageRef}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <SiteHeader/>
    <section className="hero" id="main-content"><img className="hero-photo" src="/hero-mbfhm.webp" width={2000} height={1000} alt="An athlete at the lat pulldown, seen from behind, wearing the heather charcoal CYZBORG MBFHM tee with the My Body Fucking Hates Me back print" fetchPriority="high"/><div className="hero-shade"/><div className="shell hero-inner"><div className="hero-copy"><HeroSlogan/><p className="hero-tagline">GRAPHIC T-SHIRTS &amp; GYMWEAR</p><p className="release-note">COMING IN 2027</p><div className="hero-actions"><a className="button primary" href="#apparel">LAUNCH</a><a className="button outline" href="#music">AUDIO <Play size={14} fill="currentColor"/></a></div></div></div></section>
    <section className="category-grid" aria-label="Explore CYZBORG">
      <a href="#apparel" className="category apparel-panel"><span className="apparel-media" aria-hidden="true"><img src="/apparel-original.jpg" alt="" loading="lazy"/><img className="bench-correction" src="/apparel-adjustable-bench.jpg" alt="" loading="lazy"/></span><div><h2>APPAREL</h2><p>GRAPHIC T-SHIRTS<br/>&amp; GYMWEAR</p><ArrowUpRight className="category-arrow" aria-hidden="true"/></div></a>
      <a href="#music" className="category music-panel"><img src="/branded-headphones.jpg" alt="" loading="lazy"/><div><h2>MUSIC</h2><p>NOW STREAMING ON<br/>MAJOR PLATFORMS.</p><ArrowUpRight className="category-arrow" aria-hidden="true"/></div></a>
      <a href="#mission" className="category mission-panel"><img src="/official-hero.jpg" alt="" loading="lazy"/><div><h2>SYSTEM</h2><p>HUMAN EFFORT,<br/>ENHANCED BY<br/>TECHNOLOGY.</p><ArrowUpRight className="category-arrow" aria-hidden="true"/></div></a>
    </section>
    <Collection/>
    <Music/>
    <Mission/>
    <section id="join" className="network section-block"><div className="shell"><div className="network-heading"><h2>THE NETWORK</h2><p>MUSIC. APPAREL. CINEMATIC CONTENT.</p></div><div className="network-links"><a className="network-tiktok" href="https://tiktok.com/@cyzborg" target="_blank" rel="noreferrer"><span className="social-icon"><img src="/icons/tiktok.svg" alt=""/></span><div><strong>TIKTOK</strong><span>@CYZBORG</span></div><ArrowUpRight className="social-arrow" aria-hidden="true"/></a><a className="network-instagram" href="https://instagram.com/cyzborg" target="_blank" rel="noreferrer"><span className="social-icon"><img src="/icons/instagram-pink.svg" alt=""/></span><div><strong>INSTAGRAM</strong><span>@CYZBORG</span></div><ArrowUpRight className="social-arrow" aria-hidden="true"/></a><a className="network-youtube" href="https://youtube.com/@CYZBORG.Official" target="_blank" rel="noreferrer"><span className="social-icon"><img src="/icons/youtube-red.svg" alt=""/></span><div><strong>YOUTUBE</strong><span>@CYZBORG.OFFICIAL</span></div><ArrowUpRight className="social-arrow" aria-hidden="true"/></a><a className="network-x" href="https://x.com/cyzborg_" target="_blank" rel="noreferrer"><span className="social-icon"><img src="/icons/x.svg" alt=""/></span><div><strong>X</strong><span>@CYZBORG_</span></div><ArrowUpRight className="social-arrow" aria-hidden="true"/></a><a className="network-facebook" href="https://www.facebook.com/cyzborg.official" target="_blank" rel="noreferrer"><span className="social-icon"><img src="/icons/facebook-blue.svg" alt=""/></span><div><strong>FACEBOOK</strong><span>@CYZBORG.OFFICIAL</span></div><ArrowUpRight className="social-arrow" aria-hidden="true"/></a><a className="network-contact" href="mailto:contact@cyzborg.com"><span className="social-icon"><Mail aria-hidden="true"/></span><div><strong>CONTACT</strong><span>CONTACT@CYZBORG.COM</span></div><ArrowUpRight className="social-arrow" aria-hidden="true"/></a></div><div className="network-support"><h3>EVERY FOLLOW. EVERY SUBSCRIPTION. <span className="brand-copper">IT ALL MATTERS.</span></h3><p>Your support pushes us to work harder, create more, and keep CYZBORG moving forward.</p></div></div></section><section id="first-access" className="first-access"><img className="first-access-background" src="/new-mexico-landscape.jpg" alt="" loading="lazy"/><div className="shell newsletter"><div className="first-access-heading"><h2>GET FIRST ACCESS</h2><p className="first-access-copy">Be the first to know when the drop goes live, with exclusive updates on new apparel, music, and what’s next for CYZBORG.</p></div><div className="first-access-form">{state==="success"?<p className="signup-success" role="status"><Check size={20}/> Almost there. Check your email and confirm to lock in first access.</p>:<form onSubmit={subscribe}><label htmlFor="email">Email address</label><div className="signup-row"><input type="email" id="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address" required maxLength={254} autoComplete="email"/><button className="button primary" type="submit" disabled={state==="saving"}>{state==="saving"?<LoaderCircle size={16} className="spin"/>:"SUBSCRIBE"}</button></div><p className="consent">By subscribing, you confirm you’re 13 or older and agree to receive CYZBORG emails about drops, music, and content. Unsubscribe anytime. See our <a href="/privacy">Privacy Policy</a>.</p>{state==="error"&&<p className="form-error" role="alert">We couldn’t save your email. Please try again.</p>}</form>}</div></div></section>
    <footer><div className="shell footer-inner"><a className="brand" href="#top" aria-label="CYZBORG home"><Brand/></a><nav aria-label="Footer"><span className="nav-coming">SHOP <small>SOON</small></span><span className="nav-coming">ORIGIN <small>SOON</small></span><a href="#apparel">LAUNCH</a><a href="#music">AUDIO</a><a href="#mission">SYSTEM</a><a href="/calculator">CALCULATOR</a><a href="#join">SOCIALS</a></nav><p>NEW MEXICO, USA <span className="brand-copper">⚡</span> EST. 2026</p></div><div className="shell legal"><span>© 2026 CYZBORG LLC. ALL RIGHTS RESERVED. CYZBORG™ IS A TRADEMARK OF CYZBORG LLC.</span><nav className="legal-links" aria-label="Legal"><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Use</a><a href="mailto:contact@cyzborg.com?subject=Data%20request">Data requests</a><OwnerLink/></nav></div></footer>
  </main></AudioDockProvider>;
}
