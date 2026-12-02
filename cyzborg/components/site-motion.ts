"use client";
import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
// iOS address-bar show/hide resizes the viewport; don't recalculate on that alone.
ScrollTrigger.config({ignoreMobileResize:true});

const EXPO = "expo.out";

// Everything is visible by default. Motion only hides content after this script runs,
// so a failed script never leaves the page blank.
export function useSiteMotion(root:RefObject<HTMLElement|null>){
  useLayoutEffect(()=>{
    if(!root.current)return;
    const ctx=gsap.context(()=>{
      const mm=gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)",()=>{
        helmetStrike();
        heroDepth();
        choreography();
        const stopRail=systemRail(false);
        return ()=>{stopRail?.();};
      });
      // Reduced motion: no movement, but the System pillars still switch on as you reach them.
      mm.add("(prefers-reduced-motion: reduce)",()=>systemRail(true));
    },root);
    // Re-measure trigger positions whenever the page height changes (images, fonts, the music
    // section switching to its phone layout). Without this, iOS can leave content hidden until
    // the very bottom of the page is reached.
    let t:ReturnType<typeof setTimeout>|null=null;
    const refresh=()=>{if(t)clearTimeout(t);t=setTimeout(()=>ScrollTrigger.refresh(),120);};
    const ro=new ResizeObserver(refresh);ro.observe(document.body);
    window.addEventListener("load",refresh);
    document.fonts?.ready.then(refresh).catch(()=>{});
    // Safety net: anything on screen that is still hidden after a moment is faded in directly.
    const io=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;const el=e.target as HTMLElement;
      setTimeout(()=>{if(+getComputedStyle(el).opacity<0.05)gsap.to(el,{opacity:1,y:0,scale:1,filter:"none",clipPath:"none",duration:.45,ease:"power2.out",overwrite:true});},700);}},{threshold:0.15});
    document.querySelectorAll(".rp-art,.drop-card,.network-links>a,.disco-card,.category").forEach(el=>io.observe(el));
    return ()=>{io.disconnect();ro.disconnect();window.removeEventListener("load",refresh);if(t)clearTimeout(t);ctx.revert();};
  },[root]);
}

// Intro, once per visit on the home page: the white simple helmet strikes in on black, then flies toward you
// and the hero is there. The overlay is in index.html (so nothing flashes first); index.html only adds
// html.intro when it should play, and a CSS failsafe clears it after 3 s even if this never runs.
function helmetStrike(){
  const html=document.documentElement,o=document.getElementById("intro"),h=o?.querySelector("img");
  if(!html.classList.contains("intro")||!o||!h)return;
  const done=()=>{html.classList.remove("intro");try{sessionStorage.setItem("cyzborg-intro","1");}catch{}};
  window.scrollTo(0,0);
  gsap.timeline({onComplete:done})
    .fromTo(h,{scale:1.6,opacity:0},{scale:1,opacity:1,duration:.16,ease:"power4.in"},.1)   // strike
    .to(h,{scale:9,opacity:0,duration:.55,ease:"power3.in"},.5)                                // fly through the visor
    .to(o,{backgroundColor:"rgba(5,5,5,0)",duration:.4,ease:"power2.out"},.72)
    .from([".hero-tagline",".release-note",".hero-actions"],{y:14,opacity:0,duration:.6,stagger:.07,ease:EXPO},.85);
}

// Scrolling away from the hero: the campaign drifts slower than the copy.
function heroDepth(){
  const hero=document.querySelector(".hero");
  if(!hero)return;
  const scroll={trigger:hero,start:"top top",end:"bottom top",scrub:true};
  gsap.to(".hero-photo",{yPercent:8,ease:"none",scrollTrigger:scroll});
  gsap.to(".hero-copy",{yPercent:-18,opacity:.25,ease:"none",scrollTrigger:scroll});
}

// Lists arrive as lists; each surface gets its own material, not one shared fade.
function choreography(){
  gsap.from(".category",{clipPath:"inset(100% 0 0 0)",duration:0.9,ease:EXPO,stagger:0.1,
    scrollTrigger:{trigger:".category-grid",start:"top 98%",once:true}});

  // Lineup cards: each one rises in as it reaches the viewport; lanes are offset slightly so a row arrives left to right.
  gsap.utils.toArray<HTMLElement>(".drop-card").forEach((card,i)=>{
    gsap.fromTo(card,{y:32,opacity:0},{y:0,opacity:1,duration:0.7,ease:EXPO,delay:(i%3)*0.07,
      scrollTrigger:{trigger:card,start:"top 95%",once:true}});
  });

  gsap.utils.toArray<HTMLElement>(".rp-art").forEach(art=>{
    gsap.fromTo(art,{filter:"blur(12px)",scale:.94,opacity:0},{filter:"blur(0px)",scale:1,opacity:1,duration:0.9,ease:EXPO,clearProps:"filter",
      scrollTrigger:{trigger:art,start:"top 85%",once:true}});
  });

  ScrollTrigger.batch(".disco-card",{start:"top 94%",once:true,
    onEnter:els=>gsap.fromTo(els,{y:16,opacity:0},{y:0,opacity:1,duration:0.6,ease:EXPO,stagger:{each:0.04,amount:0.28},overwrite:true})});
  gsap.set(".disco-card",{opacity:0});

  ScrollTrigger.batch(".network-links > a",{start:"top 92%",once:true,
    onEnter:els=>gsap.fromTo(els,{y:20,opacity:0},{y:0,opacity:1,duration:0.6,ease:EXPO,stagger:0.05,overwrite:true})});
  gsap.set(".network-links > a",{opacity:0});
}

// Focus → Track → Learn → Adapt is a real sequence, so scroll drives it:
// the rail fills and each pillar powers up as it is reached.
function systemRail(reduced:boolean){
  const section=document.querySelector<HTMLElement>(".mission-pillars");
  if(!section)return;
  const pillars=gsap.utils.toArray<HTMLElement>(".mission-pillar",section);
  section.classList.add("system-armed");
  pillars.forEach(p=>{
    ScrollTrigger.create({trigger:p,start:"top 72%",once:true,onEnter:()=>p.classList.add("is-online")});
  });
  if(!reduced){
    gsap.fromTo(".system-rail-fill",{scaleX:0},{scaleX:1,ease:"none",
      scrollTrigger:{trigger:section,start:"top 80%",end:"bottom 70%",scrub:0.4}});
  }
  return ()=>{section.classList.remove("system-armed");pillars.forEach(p=>p.classList.remove("is-online"));};
}
