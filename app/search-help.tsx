"use client";
import {useEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import {X} from "lucide-react";
import {useLanguage} from "./language";

const quietUntilKey = "offplan-search-help-quiet-until";
const interestDelay = 45000;

export function pauseSearchHelp(days:number) {
  try {
    localStorage.setItem(quietUntilKey,String(Date.now()+days*86400000));
  } catch { /* The component also suppresses the prompt for this visit. */ }
}

type Props = {
  projectOpen:boolean;
  formOpen:boolean;
  completed:boolean;
  onStart:()=>void;
};

export function SearchHelp({projectOpen,formOpen,completed,onStart}:Props) {
  const {tr}=useLanguage();
  const [catalogueVisible,setCatalogueVisible]=useState(false);
  const [visibleTab,setVisibleTab]=useState(false);
  const [ready,setReady]=useState(false);
  const [dismissed,setDismissed]=useState(false);
  const [editing,setEditing]=useState(false);
  const timeLeft=useRef(interestDelay);

  useEffect(()=>{
    const section=document.getElementById("projekt");
    if(!section)return;
    const observer=new IntersectionObserver(([entry])=>setCatalogueVisible(entry.isIntersecting));
    observer.observe(section);
    const visibility=()=>setVisibleTab(!document.hidden && document.hasFocus());
    const typing=()=>{
      const el=document.activeElement;
      setEditing(!el?.closest(".searchHelp")&&Boolean(el?.closest("input,textarea,select,.projectEnquiry details[open]")));
    };
    const storage=()=>{
      try{if(Number(localStorage.getItem(quietUntilKey))>Date.now())setDismissed(true)}catch{}
    };
    storage();visibility();
    const updateFocus=()=>queueMicrotask(typing);
    document.addEventListener("visibilitychange",visibility);
    window.addEventListener("focus",visibility);window.addEventListener("blur",visibility);
    window.addEventListener("storage",storage);
    document.addEventListener("focusin",updateFocus);document.addEventListener("focusout",updateFocus);
    document.addEventListener("toggle",typing,true);
    return ()=>{
      observer.disconnect();
      document.removeEventListener("visibilitychange",visibility);
      window.removeEventListener("focus",visibility);window.removeEventListener("blur",visibility);
      window.removeEventListener("storage",storage);
      document.removeEventListener("focusin",updateFocus);document.removeEventListener("focusout",updateFocus);
      document.removeEventListener("toggle",typing,true);
    };
  },[]);
  const eligible=(catalogueVisible||projectOpen)&&visibleTab&&!formOpen&&!completed&&!dismissed&&!editing;
  useEffect(()=>{
    if(!eligible||ready)return;
    const start=performance.now();
    const timer=setTimeout(()=>setReady(true),timeLeft.current);
    return ()=>{clearTimeout(timer);timeLeft.current=Math.max(0,timeLeft.current-(performance.now()-start))};
  },[eligible,ready]);
  if(!eligible||!ready)return null;
  const host=projectOpen?document.querySelector("dialog.caseDialog"):document.body;
  if(!host)return null;
  function dismiss(){setDismissed(true);pauseSearchHelp(7)}
  return createPortal(<aside className="searchHelp" aria-label={tr("Home search help")}>
    <button className="helpClose" onClick={dismiss} aria-label={tr("Dismiss")}><X size={17}/></button>
    <h3>{tr("Haven’t found the right home?")}</h3>
    <p>{tr("Find a home that fits your plans.")}</p>
    <button className="pill dark" type="button" onClick={()=>{dismiss();onStart()}}>{tr("Build my wish list")}</button>
  </aside>,host);
}
