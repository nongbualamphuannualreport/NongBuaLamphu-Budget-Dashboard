'use client';
import {useCallback,useEffect,useLayoutEffect,useRef,useState,type PointerEvent,type FocusEvent,type KeyboardEvent} from 'react';
import {createPortal} from 'react-dom';
export type TipContent={title:string;rows:[string,string][];note?:string};
type Tip=TipContent&{x:number;y:number};
function FloatingTip({tip}:{tip:Tip}){
 const ref=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
  const el=ref.current;if(!el)return;
  const place=()=>{const w=el.offsetWidth,h=el.offsetHeight;const gap=14,pad=8;
   const x=tip.x+w+gap<=window.innerWidth-pad?tip.x+gap:tip.x-w-gap;
   const y=tip.y+h+gap<=window.innerHeight-pad?tip.y+gap:tip.y-h-gap;
   el.style.left=Math.max(pad,Math.min(x,window.innerWidth-w-pad))+'px';
   el.style.top=Math.max(pad,Math.min(y,window.innerHeight-h-pad))+'px';
  };
  place();window.addEventListener('resize',place);return()=>window.removeEventListener('resize',place);
 },[tip]);
 return createPortal(<div ref={ref} className="present-floating-tip" role="tooltip"><strong>{tip.title}</strong><dl>{tip.rows.map(([label,value],i)=><div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{tip.note&&<p>{tip.note}</p>}</div>,document.fullscreenElement??document.body);
}
export function usePresentationTooltip(){
 const [tip,setTip]=useState<Tip|null>(null);
 const dismiss=useCallback(()=>setTip(null),[]);
 useEffect(()=>{
  const key=(e:globalThis.KeyboardEvent)=>{if(e.key==='Escape')dismiss()};
  const outside=(e:globalThis.PointerEvent)=>{if(!(e.target instanceof Element)||!e.target.closest('[data-present-tip]'))dismiss()};
  document.addEventListener('keydown',key);document.addEventListener('pointerdown',outside);document.addEventListener('fullscreenchange',dismiss);window.addEventListener('scroll',dismiss,true);
  return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside);document.removeEventListener('fullscreenchange',dismiss);window.removeEventListener('scroll',dismiss,true)};
 },[dismiss]);
 const tipProps=(content:TipContent)=>{
  const show=(x:number,y:number)=>setTip({...content,x,y});
  const anchor=(target:Element)=>{const r=target.getBoundingClientRect();show(r.left+r.width/2,r.top+r.height/2)};
  const move=(e:PointerEvent<Element>)=>{if(e.pointerType!=='touch')show(e.clientX,e.clientY)};
  return {'data-present-tip':'true',tabIndex:0,role:'button' as const,'aria-label':content.title+' · '+content.rows.map(([k,v])=>k+' '+v).join(' · '),
   onPointerEnter:move,onPointerMove:move,onPointerLeave:(e:PointerEvent<Element>)=>{if(e.pointerType!=='touch')dismiss()},
   onPointerDown:(e:PointerEvent<Element>)=>{if(e.pointerType==='touch')show(e.clientX,e.clientY)},
   onFocus:(e:FocusEvent<Element>)=>anchor(e.currentTarget),onBlur:dismiss,
   onKeyDown:(e:KeyboardEvent<Element>)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();anchor(e.currentTarget)}else if(e.key==='Escape')dismiss()}
  };
 };
 return {tipProps,tooltip:tip?<FloatingTip tip={tip}/>:null,dismiss};
}
