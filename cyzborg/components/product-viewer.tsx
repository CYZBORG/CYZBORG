"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
export type Shirt = {name:string;color:string;front:string;back:string};
// Split viewer: the garment on the left; side switch, sizes, and fit & fabric details on the right.
const SIZES=["S","M","L","XL","2XL","3XL"];
// American Apparel 2001CVC Unisex CVC Tee (the Drop 01 blank).
const DETAILS:[string,string][]=[
 ["Fit","Unisex relaxed fit with a classic crew neck."],
 ["Fabric","60% combed ring-spun cotton, 40% recycled polyester. Lightweight 4.6 oz (156 g/m²), soft hand feel and breathable."],
 ["Build","Side-seamed body, taped neck and shoulders."],
 ["Care","Machine wash cold, inside out. Tumble dry low. Don't iron the print."],
];
// variants: other colourways of the same tee; picking one swaps the image and colour name in place.
export default function ProductViewer({product:initial,variants,lead="front",onClose,onColour}:{product:Shirt;variants?:Shirt[];lead?:"front"|"back";onClose:()=>void;onColour?:(i:number)=>void}){
 const [pick,setPick]=useState(()=>Math.max(0,variants?.findIndex(v=>v.front===initial.front)??0));
 const product=variants?.[pick]??initial;
 const dialog=useRef<HTMLDialogElement>(null);
 const [side,setSide]=useState<"front"|"back">(lead);
 const [zoom,setZoom]=useState(false);
 useEffect(()=>{const el=dialog.current;const prior=document.body.style.overflow;document.body.style.overflow="hidden";el?.showModal();el?.querySelector<HTMLButtonElement>(".sv-close")?.focus({preventScroll:true,focusVisible:false} as FocusOptions);return ()=>{document.body.style.overflow=prior;};},[]);
 return <dialog ref={dialog} className="shirt-viewer" onClose={onClose} onCancel={e=>{if(zoom){e.preventDefault();setZoom(false);}}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}} aria-labelledby="shirt-view-title">
  <div className={`sv-stage${zoom?" is-zoom":""}`}>
   <button type="button" className="sv-zoom" onClick={()=>setZoom(z=>!z)} aria-label={zoom?"Show details":`View the ${side} larger`} aria-pressed={zoom}/>{zoom&&<button type="button" className="viewer-close sv-zoom-close" onClick={()=>setZoom(false)} aria-label="Exit full-size view"><X/></button>}{(["front","back"] as const).map(s=><img key={s} src={`/${product[s]}`} alt={`${product.name}, ${product.color}, ${s}`} className={side===s?"is-on":""} aria-hidden={side!==s}/>)}
   <div className="sv-switch" role="group" aria-label="Side">{(["front","back"] as const).map(s=><button key={s} aria-pressed={side===s} onClick={()=>setSide(s)}>{s.toUpperCase()}</button>)}</div></div>
  <div className="sv-side">
   <button className="viewer-close sv-close" onClick={()=>dialog.current?.close()} aria-label="Close shirt viewer"><X/></button>
   <p className="sv-tag">CONCEPT MOCKUP</p>
   <h2 id="shirt-view-title">{product.name}</h2>
   <p className="sv-color">{product.color}</p>
   {variants&&variants.length>1&&<div className="sv-sizes sv-colours"><p className="sv-label">Colour: <span>{product.color}</span></p><ul aria-label="Colours">{variants.map((v,i)=><li key={v.front}><button aria-pressed={i===pick} onClick={()=>{setPick(i);onColour?.(i);}}>{v.color}</button></li>)}</ul></div>}
   <div className="sv-sizes"><p className="sv-label">Sizes</p><ul aria-label="Available sizes">{SIZES.map(z=><li key={z}>{z}</li>)}</ul></div>
   <p className="sv-limited"><b>Limited quantity.</b> Drop 01 is a small first run, January 2027.</p>
   <dl className="sv-details">{DETAILS.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
  </div>
 </dialog>;
}
