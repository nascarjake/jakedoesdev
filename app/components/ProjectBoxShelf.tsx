"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Project } from "../data/portfolio";
import { projectMedia } from "../data/project-media";
import styles from "./ProjectBoxShelf.module.css";

export function isBoxFace(caption: string) {
  return /^Box art:\s*(?:front|spine|back)(?:\s|$)/i.test(caption);
}
function boxFace(p: Project, face: "front" | "spine" | "back") {
  return p.media?.find(m => m.kind === "image" && new RegExp("^Box art:\\s*" + face + "(?:\\s|$)", "i").test(m.caption))?.url;
}
function Case({ p, back = false }: { p: Project; back?: boolean }) {
  const url = boxFace(p, back ? "back" : "front");
  const spine = boxFace(p, "spine");
  return <span className={styles.case} data-accent={p.accent}>
    <span className={styles.face}>{url ? <img src={url} loading="lazy" alt="" /> : <>
      <small>{p.category}</small><strong>{p.title}</strong><b aria-hidden="true">{p.signal}</b>
    </>}</span>
    <span className={styles.spine}>{spine && <img src={spine} loading="lazy" alt="" />}</span>
  </span>;
}
function yearLabel(year: string) {
  const value = year.trim();
  return /^(19|20)\d{2}$/.test(value) ? value : /^(current|now)$/i.test(value) ? "Current" : "Undated";
}
function yearRank(label: string) {
  return label === "Current" ? Infinity : label === "Undated" ? 0 : Number(label);
}
export function ProjectBoxShelf({ catalog, onDetails, timeline = false }: {
  catalog: Project[]; onDetails: (p: Project) => void; timeline?: boolean;
}) {
  const [selected,setSelected] = useState<Project|null>(null);
  const dialog=useRef<HTMLDialogElement>(null), opener=useRef<HTMLButtonElement>(null), title=useRef<HTMLHeadingElement>(null);
  const id=useId();
  const publicItems=catalog.filter(p=>p.published!==false);
  const groups=new Map<string,Project[]>();
  for(const p of publicItems){
    const label=timeline ? yearLabel(p.year || "") : "Experiment shelf";
    groups.set(label,[...(groups.get(label)||[]),p]);
  }
  const ordered=Array.from(groups.entries()).sort(([a],[b])=>yearRank(b)-yearRank(a)).flatMap(([,ps])=>ps);
  const index=ordered.findIndex(p=>p.id===selected?.id);
  const adjacent=(dir:number)=>ordered.length>1 ? ordered[(index+dir+ordered.length)%ordered.length] : null;
  const previous=adjacent(-1), next=adjacent(1);
  const still=selected && (selected.media?.find(m=>m.kind==="image"&&!isBoxFace(m.caption))?.url || projectMedia[selected.id]?.shots[0]?.src);
  const clip=selected?.media?.find(m=>m.kind==="video" && (/^video\//.test(m.mimeType||"") || /\.(mp4|webm)(?:\?|$)/i.test(m.url)));
  const open=Boolean(selected);
  useEffect(()=>{
    if(!open || !dialog.current)return;
    const d=dialog.current, old=document.body.style.overflow;
    if(!d.open)d.showModal();
    d.scrollTop=0;
    document.body.style.overflow="hidden";
    title.current?.focus({preventScroll:true});
    return ()=>{ if(d.open)d.close(); document.body.style.overflow=old; };
  },[open]);
  function dismiss(restore=true){
    dialog.current?.close();setSelected(null);
    if(restore)requestAnimationFrame(()=>opener.current?.focus({preventScroll:true}));
  }
  function navigate(p:Project|null){if(p){setSelected(p);requestAnimationFrame(()=>title.current?.focus({preventScroll:true}));}}
  return <div className={styles.shelves}>
    {[...groups.entries()].sort(([a],[b])=>yearRank(b)-yearRank(a)).map(([year, items])=><section key={year} aria-label={year}>
      {timeline&&<h3 className={styles.year}>{year}</h3>}
      <ul className={styles.row}>{items.map(p=><li key={p.id}><button aria-haspopup="dialog" aria-label={"Open "+p.title+" box"} onClick={e=>{opener.current=e.currentTarget;setSelected(p);}}><Case p={p}/></button></li>)}</ul>
    </section>)}
    <dialog className={styles.dialog} ref={dialog} aria-labelledby={id} onClick={e=>{if(e.target===e.currentTarget)dismiss();}} onCancel={e=>{e.preventDefault();dismiss();}}
      onKeyDown={e=>{if(e.target instanceof HTMLElement&&e.target.closest("video"))return;if(e.key==="ArrowLeft"){e.preventDefault();navigate(previous);}if(e.key==="ArrowRight"){e.preventDefault();navigate(next);}}}>
      {selected&&<div className={styles.caseScene}>
        {previous&&<button className={styles.neighbor} onClick={()=>navigate(previous)} aria-label={"Previous: "+previous.title}><Case p={previous}/><small>← Previous</small></button>}
        <article className={styles.preview} key={selected.id}>
          <header><span>{selected.category} / {yearLabel(selected.year||"")}</span><button onClick={()=>dismiss()} aria-label="Close box">Close ×</button></header>
          <div className={styles.spread}>
            <div className={styles.boxDisplay}><Case p={selected}/>{boxFace(selected,"back")&&<Case p={selected} back/>}</div>
            <div className={styles.info}>
              <h2 id={id} ref={title} tabIndex={-1}>{selected.title}</h2>
              <p>{selected.eyebrow}</p>
              {clip ? <video src={clip.url} poster={clip.posterUrl||still||undefined} controls muted playsInline preload="metadata" aria-label={selected.title+" preview"}/> : still ? <img className={styles.still} src={still} alt={selected.title+" preview"}/> : null}
              <p>{selected.summary}</p><button className={styles.more} onClick={()=>{dismiss(false);onDetails(selected);}}>View more <span aria-hidden="true">↗</span></button>
            </div>
          </div>
        </article>
        {next&&<button className={styles.neighbor} onClick={()=>navigate(next)} aria-label={"Next: "+next.title}><Case p={next}/><small>Next →</small></button>}
      </div>}
    </dialog>
  </div>;
}
