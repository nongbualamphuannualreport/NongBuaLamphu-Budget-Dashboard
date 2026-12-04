'use client';
import {useEffect,useState,useCallback} from 'react';
import Link from 'next/link';
import {ArrowLeft,Maximize,Minimize,RefreshCw,Wallet,Coins,ReceiptText,HandCoins,PiggyBank,BarChart3,CalendarDays,Landmark} from 'lucide-react';
import {moneyTH,type DisbursementReport} from '@/lib/disbursement';
type Snapshot={report:DisbursementReport|null;preview:boolean;monthly?:{month:string;net:number}[];opening?:number};
const colors=['#d91674','#f69bc2','#edb348','#9d86d5','#dce6e2'];
const money=(n:number)=>moneyTH(n);
const short=(n:number)=>new Intl.NumberFormat('th-TH',{maximumFractionDigits:2}).format(n/1000000);
const pct=(n:number,b:number)=>b>0?n/b*100:0;
const dateTH=(s:string)=>new Intl.DateTimeFormat('th-TH',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Bangkok'}).format(new Date(s+'T12:00:00+07:00'));
const months=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
export function PresentationDashboard(){
 const [data,setData]=useState<Snapshot|null>(null);
 const [busy,setBusy]=useState(true),[error,setError]=useState(''),[full,setFull]=useState(false);
 const [auto,setAuto]=useState(false);
 const [date,setDate]=useState('');
 const [loadedAt,setLoadedAt]=useState('');
 const refresh=useCallback(async(signal?:AbortSignal)=>{
  setBusy(true);setError('');
  try{const r=await fetch('/api/disbursement'+(date?'?date='+encodeURIComponent(date):''),{cache:'no-store',signal});const v=await r.json();if(!r.ok||!v.report)throw Error(v.error||'ไม่พบข้อมูลในวันที่เลือก');if(!signal?.aborted){setData(v);setLoadedAt(new Date().toLocaleTimeString('th-TH',{timeZone:'Asia/Bangkok',hour:'2-digit',minute:'2-digit'}));}}
  catch(e){if(!signal?.aborted)setError(e instanceof Error?e.message:'โหลดข้อมูลไม่สำเร็จ');}
  finally{if(!signal?.aborted)setBusy(false);}
 },[date]);
 useEffect(()=>{const c=new AbortController();setData(null);void refresh(c.signal);return ()=>c.abort()},[refresh]);
 useEffect(()=>{if(!auto)return;const c=new AbortController();const id=window.setInterval(()=>{void refresh(c.signal)},60000);return ()=>{window.clearInterval(id);c.abort()}},[auto,refresh]);
 useEffect(()=>{const f=()=>setFull(!!document.fullscreenElement);document.addEventListener('fullscreenchange',f);return ()=>document.removeEventListener('fullscreenchange',f)},[]);
 async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else setFull(v=>!v);}catch{setFull(v=>!v)}}
 const r=data?.report,t=r?.totals;
 const budget=t?.budget??0,paid=t?.disbursed??0,po=t?.po??0,savings=t?.savings??0;
 const reserve=r?.projects.find(p=>p.code==='RESERVE')?.budget??0;
 const available=t?.available??((t?.remaining??0)-po-savings);
 const projectAvailable=available-reserve;
 const consistent=!!r&&budget>=0&&[paid,po,savings,reserve,projectAvailable].every(x=>Number.isFinite(x)&&x>=-.005)&&Math.abs(paid+po+savings+reserve+projectAvailable-budget)<.02;
 const segments=[{label:'เบิกจ่ายสะสม',n:paid},{label:'ยอดผูกพัน (PO)',n:po},{label:'เงินเหลือจ่าย',n:savings},{label:'เงินโอนยังไม่จัดสรร',n:reserve},{label:'คงเหลือใช้ได้ในโครงการ',n:projectAvailable}];
 let pos=0;
 const stops=segments.map((s,i)=>{const start=pos;pos+=pct(Math.max(0,s.n),budget);return colors[i]+' '+start+'% '+pos+'%'}).join(',');
 const projects=(r?.projects??[]).filter(p=>p.code!=='RESERVE');
 const ranked=[...projects].sort((a,b)=>b.budget-a.budget).slice(0,5);
 const agencies=new Set((r?.activities??[]).map(a=>a.agency?.trim()).filter(Boolean)).size;
 const active=projects.filter(p=>p.disbursed>0).length;
 const savingsRows=(r?.activities??[]).filter(a=>(a.savings??0)>0);
 const source=savingsRows[0];
 const metrics=[{label:'งบประมาณรวม',n:budget,Icon:Coins},{label:'เบิกจ่ายสะสม',n:paid,Icon:ReceiptText},{label:'ยอดผูกพัน (PO)',n:po,Icon:HandCoins},{label:'คงเหลือใช้ได้รวม',n:available,Icon:Wallet},{label:'เงินเหลือจ่าย',n:savings,Icon:PiggyBank}];
 // No fictional Oct/Sep numbers: show the actual recorded months only.
 const monthly=data?.monthly??[];
 const opening=data?.opening;
 const ceiling=Math.max(1,...monthly.map(m=>Math.abs(m.net)));
 const hasNegative=monthly.some(m=>m.net<0);
 return <main className={'present-page'+(full?' present-full':'')}>
  <header className="present-header"><div className="present-brand"><div className="present-mark"><Landmark size={26}/></div><div><h1>จังหวัดหนองบัวลำภู</h1><p>ระบบติดตามงบประมาณ · ปีงบประมาณ 2570</p></div></div><div className="present-tools"><Link href="/"><ArrowLeft size={17}/> <span>หน้าหลัก</span></Link><label className="present-date"><CalendarDays size={16}/><input aria-label="วันที่รายงานย้อนหลัง" type="date" value={date} max={new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Bangkok'}).format(new Date())} onChange={e=>setDate(e.target.value)}/></label>{date&&<button onClick={()=>setDate('')}>ล่าสุด</button>}<button onClick={()=>void refresh()} disabled={busy}><RefreshCw size={17}/> <span>อัปเดต</span></button><button className="present-primary" onClick={()=>void fullscreen()}>{full?<Minimize size={17}/>:<Maximize size={17}/>} <span>{full?'ออกจากเต็มจอ':'เต็มจอ'}</span></button></div></header>
  <div className="present-title"><div><span className="present-eyebrow"><BarChart3 size={16}/> Executive Budget Overview</span><h2>ภาพรวมงบประมาณจังหวัดหนองบัวลำภู</h2><p>ติดตามผลการเบิกจ่าย การผูกพัน และเงินคงเหลือในภาพเดียว</p></div><div className="present-dateinfo"><strong>{r?'ข้อมูล ณ '+dateTH(r.as_of_date):'ปีงบประมาณ 2570'}</strong><span>Staging · {busy?'กำลังโหลดข้อมูล':loadedAt?'อัปเดต '+loadedAt+' น.':'รอข้อมูล'}</span></div></div>
  {error&&<div className="present-alert" role="alert">{error}{data?' · กำลังแสดงข้อมูลที่โหลดสำเร็จครั้งก่อน':''}</div>}
  {data?.preview&&<div className="present-alert">ข้อมูลอ้างอิง ไม่ใช่ข้อมูลล่าสุดจากฐานข้อมูล</div>}
  {!r?<section className="present-empty" aria-live="polite">{busy?'กำลังโหลดรายงานงบประมาณ…':'ไม่พบข้อมูลรายงาน กรุณาเลือกวันที่หรืออัปเดตอีกครั้ง'}</section>:<>
  <section className="present-metrics" aria-label="ยอดสรุปงบประมาณ">{metrics.map(({label,n,Icon},i)=><article key={label} className="present-metric"><div className={'present-icon pi-'+i}><Icon size={22}/></div><div><span>{label}</span><strong>{money(n)}</strong><small>บาท · {pct(n,budget).toFixed(2)}%</small></div></article>)}</section>
  <section className="present-charts">
   <article className="present-card"><h3>สัดส่วนการใช้จ่ายงบประมาณ</h3><p>จำแนกจากวงเงินทั้งหมด</p>{consistent?<div className="present-donut-wrap"><div role="img" aria-label={'เบิกจ่ายแล้ว '+pct(paid,budget).toFixed(2)+' เปอร์เซ็นต์'} className="present-donut" style={{background:budget>0?'conic-gradient('+stops+')':'#eee'}}><div><strong>{pct(paid,budget).toFixed(2)}%</strong><span>เบิกจ่ายแล้ว</span></div></div><div className="present-legend">{segments.map((s,i)=><div key={s.label}><i style={{background:colors[i]}}/><span>{s.label}<b>{money(s.n)} บาท</b></span></div>)}</div></div>:<p className="present-alert">ยอดรวมไม่สอดคล้องกัน จึงไม่แสดงสัดส่วน</p>}</article>
   <article className="present-card present-monthly"><h3>ผลเบิกจ่ายรายเดือน</h3><p>ยอดสุทธิจากรายการบันทึก · หน่วย: ล้านบาท</p>{monthly.length?<><div className="present-bars" role="img" aria-label={monthly.map(m=>m.month+' '+money(m.net)+' บาท').join(', ')}>{monthly.map(m=><div className="present-bar-col" key={m.month}><b>{short(m.net)}</b><div className={'present-bar-track'+(hasNegative?' negative-track':'')}><i className={m.net<0?'negative':''} style={{height:(Math.abs(m.net)/ceiling*(hasNegative?48:100))+'%'}}/></div><span>{months[Number(m.month.slice(5))-1]} {String(Number(m.month.slice(0,4))+543).slice(-2)}</span></div>)}</div><div className="present-chart-note">ยอดสะสมตั้งต้น (ไม่แยกรายเดือน) {money(opening??0)} บาท</div></>:<div className="present-empty-chart">ยังไม่มีรายการเบิกจ่ายที่แยกเป็นรายเดือน</div>}</article>
   <article className="present-card"><h3>ภาพรวมโครงการและกิจกรรม</h3><p>ตามข้อมูล ณ วันที่รายงาน</p><div className="present-counts"><div><span>โครงการทั้งหมด</span><strong>{projects.length}</strong></div><div><span>กิจกรรมย่อย</span><strong>{r.activities.length}</strong></div><div><span>หน่วยดำเนินการ (ตามชื่อที่บันทึก)</span><strong>{agencies}</strong></div><div><span>โครงการที่มีการเบิกจ่าย</span><strong>{active}</strong></div><div><span>โครงการที่ยังไม่เบิกจ่าย</span><strong>{projects.length-active}</strong></div></div><Link className="present-detail" href="/?view=projects">ดูรายละเอียดโครงการ →</Link></article>
   <article className="present-card present-projects"><h3>5 โครงการที่มีวงเงินสูงสุด</h3><p>วงเงินและร้อยละการเบิกจ่าย</p><div className="present-rank">{ranked.map(p=><div key={p.code}><div><strong title={p.name}>{p.code} · {p.name}</strong><b>{short(p.budget)} ลบ.</b></div><div className="present-rank-track"><i style={{width:pct(p.budget,ranked[0]?.budget??0)+'%'}}/></div><small>เบิกจ่าย {pct(p.disbursed,p.budget).toFixed(2)}%</small></div>)}</div></article>
   <article className="present-card present-funds"><h3>เงินเหลือจ่ายและเงินโอน</h3><div className="present-fund-grid"><Link href="/?view=savings"><span>เงินเหลือจ่ายที่ยืนยัน</span><strong>{money(savings)}</strong><small>บาท · {savingsRows.length} กิจกรรม</small></Link><Link href="/reserve"><span>เงินโอนยังไม่จัดสรร</span><strong>{money(reserve)}</strong><small>บาท · ดูรายละเอียด</small></Link></div>{source?<p className="present-source"><b>ที่มา {source.project_code}:</b> {source.activity}{savingsRows.length>1?' และอีก '+(savingsRows.length-1)+' กิจกรรม':''}</p>:<p className="present-source">ยังไม่มีรายการเงินเหลือจ่ายที่ยืนยัน</p>}<small className="present-note">ยอดคงเหลือใช้ได้รวม รวมเงินโอนที่ยังไม่จัดสรร; ยังไม่ใช่วงเงินพร้อมใช้ของโครงการ</small></article>
  </section></>}
  <footer className="present-footer"><span>จังหวัดหนองบัวลำภู · รายงานจากระบบงบประมาณ · หน่วย: บาท เว้นแต่ระบุเป็นล้านบาท</span><label><input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/> อัปเดตอัตโนมัติทุก 1 นาที</label></footer>
 </main>;
}
