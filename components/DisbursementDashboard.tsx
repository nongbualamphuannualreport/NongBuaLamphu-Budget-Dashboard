'use client';
import {userMessage} from '@/lib/user-message';
import { useEffect, useMemo, useState } from 'react';

import Link from 'next/link';
import type { DisbursementReport, DisbursementRow } from '@/lib/disbursement';
import { moneyTH, percentTH } from '@/lib/disbursement';
import { BarChart3, CalendarDays, CircleUserRound, RefreshCw, Search, Grid2X2,X, PanelLeftClose, PanelLeftOpen, LayoutDashboard, FolderTree, ListTree, FolderPlus, Wallet, PiggyBank, ChevronRight } from 'lucide-react';

import { ProjectHierarchy } from './ProjectHierarchy';

const thaiDate = (value:string) => {
  const d = new Date(value+'T12:00:00+07:00');
  return Number.isNaN(d.getTime()) ? value : new Intl.DateTimeFormat('th-TH-u-ca-buddhist',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Bangkok'}).format(d);
};
const pct = (a:number,b:number) => Math.max(0,Math.min(100,b?a/b*100:0));
const bangkokToday = () => {
  const parts = new Intl.DateTimeFormat('en-GB', {day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Asia/Bangkok'}).formatToParts(new Date());
  const v=Object.fromEntries(parts.map(p=>[p.type,p.value]));
  return `${v.year}-${v.month}-${v.day}`;
};
function Metric({label,value,sub,tone}:{label:string,value:string,sub:string,tone?:'accent'|'blue'}){
  return <article className={`ds-kpi ${tone?'ds-kpi-'+tone:''}`}><span>{label}</span><strong>{value}</strong><small>{sub}</small></article>;
}
export function DisbursementDashboard(){
  const [report,setReport] = useState<DisbursementReport|null>(null);
  const [loading,setLoading] = useState(true);
  const [preview,setPreview] = useState(false);
  const [error,setError] = useState('');
  const [search,setSearch] = useState('');
  const [view,setView] = useState<'overview'|'projects'|'activities'|'extras'|'savings'>('overview');
  const [menuOpen,setMenuOpen] = useState(false);
  const [menuCollapsed,setMenuCollapsed] = useState(false);
  useEffect(()=>{const value=new URLSearchParams(window.location.search).get('view');if(value==='reports'){const url=new URL(window.location.href);url.searchParams.set('view','overview');window.history.replaceState(null,'',url.pathname+url.search+url.hash);}else if(value&&(['overview','projects','activities','extras','savings'] as string[]).includes(value))setView(value as typeof view);},[]);
  const selectView=(next:typeof view)=>{setView(next);setSearch('');setMenuOpen(false);const url=new URL(window.location.href);url.searchParams.set('view',next);window.history.replaceState(null,'',url.pathname+url.search+url.hash);window.scrollTo({top:0,behavior:'smooth'});};
  const [date,setDate] = useState('');
  const [reload,setReload] = useState(0);
  useEffect(()=>{
    let live = true;
    setLoading(true);setError('');
    fetch(date?`/api/disbursement?date=${encodeURIComponent(date)}`:'/api/disbursement',{cache:'no-store'})
      .then(async r=>{const x=await r.json();if(!r.ok)throw Error(x.error??'โหลดข้อมูลไม่สำเร็จ');if(live){setReport(x.report);setPreview(!!x.preview);}})
      .catch(e=>{if(live){setReport(null);setError(userMessage(e,'โหลดข้อมูลไม่สำเร็จ'));}})
      .finally(()=>{if(live)setLoading(false);});
    return ()=>{live=false;};
  },[date,reload]);
  const filtered=useMemo(()=> (view==='projects'?report?.projects??[]:report?.activities??[]).filter(r=>
    [r.name,r.activity,r.agency,r.code,r.project_code].some(t=>String(t??'').toLowerCase().includes(search.toLowerCase()))
  ),[report,view,search]);
  const totalProjects=report?.projects.filter(p=>/^P(0[1-9]|10)$/.test(String(p.code))).length??0;
  const extraProjects=report?.projects.filter(p=>p.code!=='RESERVE'&&!/^P(0[1-9]|10)$/.test(String(p.code))).length??0;
  const savingsRows=(report?.activities??[]).filter(r=>Number(r.savings??0)>0);
  const shownSavings=savingsRows.filter(r=>[r.activity,r.agency,r.project_code,report?.projects.find(p=>p.code===r.project_code)?.name].some(v=>String(v??'').toLowerCase().includes(search.toLowerCase())));
  const active=report?.projects.filter(p=>/^P(0[1-9]|10)$/.test(String(p.code))&&p.disbursed>0).length??0;

  const navItems=[{id:'overview' as const,label:'ภาพรวมงบประมาณ',Icon:LayoutDashboard},{id:'projects' as const,label:'โครงการหลัก 10 โครงการ',Icon:FolderTree},{id:'activities' as const,label:'กิจกรรมย่อย',Icon:ListTree},{id:'extras' as const,label:'โครงการที่เพิ่มภายหลัง',Icon:FolderPlus}];
  return <main className="ds-wrap">
    <div className={'ds-screen ds-shell'+(menuCollapsed?' ds-shell-collapsed':'')}>
      {menuOpen&&<button className="ds-sidebar-backdrop" aria-label="ปิดเมนู" onClick={()=>setMenuOpen(false)}/>}
      <aside id="public-budget-navigation" className={'ds-sidebar'+(menuOpen?' ds-sidebar-open':'')} aria-label="เมนูรายงานงบประมาณ">
        <div className="ds-sidebar-head"><span className="ds-mark">นภ</span><div className="ds-sidebar-brand"><strong>รายงานงบประมาณ</strong><small>ปีงบประมาณ พ.ศ. 2570</small></div><button type="button" className="ds-sidebar-collapse" onClick={()=>setMenuCollapsed(v=>!v)} aria-label={menuCollapsed?"ขยายเมนูด้านซ้าย":"ย่อเมนูด้านซ้าย"} title={menuCollapsed?"ขยายเมนู":"ย่อเมนู"} aria-expanded={!menuCollapsed}>{menuCollapsed?<PanelLeftOpen size={19}/>:<PanelLeftClose size={19}/>}</button><button type="button" className="ds-sidebar-close" onClick={()=>setMenuOpen(false)} aria-label="ปิดเมนู"><X size={19}/></button></div>
        <div className="ds-sidebar-group">ภาพรวมและโครงการ</div>
        {navItems.slice(0,4).map(({id,label,Icon})=><button key={id} className={'ds-sidebar-link'+(view===id?' active':'')} onClick={()=>selectView(id)} aria-current={view===id?'page':undefined} title={label}><Icon size={19}/><span>{label}</span></button>)}
        <div className="ds-sidebar-group">เงินเหลือจ่ายและเงินโอน</div>
        <button type="button" className={'ds-sidebar-link'+(view==='savings'?' active':'')} aria-current={view==='savings'?'page':undefined} title="เงินเหลือจ่ายจากโครงการ" onClick={()=>selectView('savings')}><PiggyBank size={19}/><span>เงินเหลือจ่ายจากโครงการ</span></button>
        <Link className="ds-sidebar-link" href="/reserve"><Wallet size={19}/><span>เงินคงเหลือจากการโอนเปลี่ยนแปลง</span></Link>
        <div className="ds-sidebar-group">นำเสนอข้อมูล</div><Link href="/presentation" className="ds-sidebar-link" title="จอนำเสนอข้อมูล"><BarChart3 size={19}/><span>จอนำเสนอข้อมูล</span></Link><div className="ds-sidebar-group">สำหรับเจ้าหน้าที่</div>
        <Link className="ds-sidebar-link" href="/admin"><CircleUserRound size={19}/><span>ระบบสำหรับเจ้าหน้าที่</span></Link>
      </aside>
      <div className="ds-shell-main">
      <header className="ds-top"><div className="ds-top-inner">
        <div className="ds-brand"><span className="ds-mark">นภ</span><div><strong className="ds-brand-desktop">รายงานผลการเบิกจ่ายงบประมาณ</strong><strong className="ds-brand-mobile">จังหวัดหนองบัวลำภู</strong><small className="ds-brand-desktop">จังหวัดหนองบัวลำภู · ปีงบประมาณ พ.ศ. 2570</small><small className="ds-brand-mobile">รายงานงบประมาณ พ.ศ. 2570</small></div></div>
        <nav><Link href="/admin" aria-label="เข้าสู่ระบบเจ้าหน้าที่" title="เข้าสู่ระบบเจ้าหน้าที่"><CircleUserRound size={20}/> <span className="ds-brand-desktop">เข้าสู่ระบบเจ้าหน้าที่</span><span className="ds-brand-mobile">เจ้าหน้าที่</span></Link></nav>
      </div></header>
      <div className="ds-content"><div className="v2-stage-notice" role="status"><strong>ระบบทดลองใช้งาน</strong><span>ดูข้อมูลได้ แต่ยังไม่สามารถบันทึกหรือแก้ไขข้อมูล</span></div>
        {view==='overview'&&<section className="ds-hero">
          <div className="ds-hero-text"><div className="ds-kicker"><span/> รายงานงบประมาณจังหวัด ประจำปีงบประมาณ พ.ศ. 2570</div><h1>รายงานผลการเบิกจ่ายงบประมาณ<br/><em>จังหวัดหนองบัวลำภู</em></h1>
            <p>สรุปวงเงินงบประมาณ ผลการเบิกจ่ายสะสม และยอดคงเหลือ พร้อมรายละเอียดจำแนกตามโครงการและกิจกรรมย่อย</p>
            <div className="ds-hero-meta"><span><CalendarDays size={14}/> {report?'ข้อมูลผลเบิกจ่าย ณ '+thaiDate(report.as_of_date):'กำลังตรวจสอบวันที่รายงาน'}</span></div>
          </div>
          <div className="ds-hero-total"><span>งบประมาณปี 2570</span><strong>{report?moneyTH(report.totals.budget):'—'}</strong><small>บาท · {totalProjects} โครงการ</small><div className="ds-hero-ring"/></div>
        </section>}
        <div className="ds-section-title"><span>รายงานประจำปีงบประมาณ พ.ศ. 2570</span><h2>{view==='savings'?'เงินเหลือจ่ายจากโครงการ':navItems.find(item=>item.id===view)?.label}</h2><p>{view==='overview'?'ภาพรวมสถานะและผลการเบิกจ่าย':view==='projects'?'เฉพาะ 10 โครงการหลักตามบัญชีงบประมาณ':view==='activities'?'ค้นหาและตรวจสอบกิจกรรมย่อยทุกโครงการ':view==='savings'?'ตรวจสอบที่มาของเงินเหลือจ่ายตามโครงการและหน่วยดำเนินการ':'โครงการที่ได้รับจัดสรรเพิ่มเติม'}</p></div>
        <div className="ds-toolbar">
          <div className="ds-view-controls"><label>ช่วงข้อมูล <select aria-label="เลือกช่วงรายงาน" value={date?'history':'latest'} onChange={e=>{if(e.target.value==='latest')setDate('');else if(!date&&report)setDate(report.as_of_date);}}><option value="latest">ข้อมูลล่าสุด</option><option value="history">ข้อมูลย้อนหลัง</option></select></label>
            {date&&<label>ข้อมูล ณ หรือก่อน <input aria-label="วันที่ย้อนหลัง" type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>}
            <button className="ds-icon-btn" onClick={()=>{setDate('');setReload(v=>v+1);}} title="รีเฟรชข้อมูลล่าสุด"><RefreshCw size={15}/> แสดงข้อมูลล่าสุด</button></div>
        </div>
        {!loading&&!error&&preview&&<p className="ds-data-notice" role="status">กำลังแสดงข้อมูลอ้างอิง ไม่ใช่ข้อมูลล่าสุด</p>}
        {date&&<p className="ds-data-notice">รายงานย้อนหลังคำนวณจากรายการที่ปรับปรุงล่าสุดตามวันที่เลือก</p>}
        {loading?<section className="ds-empty"><BarChart3 size={30}/><h2>กำลังโหลดข้อมูล...</h2></section>:error?<section className="ds-empty ds-error"><h2>ไม่สามารถแสดงรายงานได้</h2><p>{error}</p></section>:!report?<section className="ds-empty"><BarChart3 size={32}/><h2>ยังไม่มีข้อมูลสำหรับช่วงเวลาที่เลือก</h2><p>กรุณาเลือกวันที่อื่นหรือติดต่อเจ้าหน้าที่</p></section>:<>
          {view==='overview'&&<><section className="ds-kpis" aria-label="สรุปผลการเบิกจ่าย">
            <Metric label="งบประมาณรวม" value={moneyTH(report.totals.budget)} sub="บาท"/>
            <Metric label="ยอดผูกพัน (PO)" value={moneyTH(report.totals.po)} sub="บาท · ยอดผูกพันตามสัญญา"/>
            <Metric label="เบิกจ่ายสะสม" value={moneyTH(report.totals.disbursed)} sub="บาท" tone="blue"/>
            <Metric label="คงเหลือที่ใช้ได้" value={moneyTH(report.totals.available??(report.totals.remaining-report.totals.po-(report.totals.savings??0)))} sub="บาท · หลังหัก PO และเงินเหลือจ่าย"/>
            <article className="ds-kpi"><span>เงินเหลือจ่ายจากโครงการ</span><strong>{moneyTH(report.totals.savings??0)}</strong><small>บาท · {savingsRows.length} กิจกรรม</small><button type="button" className="ds-savings-link" onClick={()=>selectView('savings')}>ดูที่มาของเงินเหลือจ่าย <ChevronRight size={17}/></button></article>
            <Metric label="อัตราการเบิกจ่าย" value={percentTH(report.totals.disbursed,report.totals.budget)+'%'} sub="ของงบประมาณรวม" tone="accent"/>
          </section>
          <section className="v2-quick-panel" aria-label="เลือกดูรายละเอียด"><h2>เลือกดูรายละเอียด</h2><div className="v2-quick-grid"><Link href="/presentation"><BarChart3 size={22}/><span><strong>จอนำเสนอข้อมูล</strong><small>ภาพรวมงบประมาณแบบเต็มจอ</small></span><ChevronRight size={18}/></Link><button type="button" onClick={()=>selectView('projects')}><FolderTree size={22}/><span><strong>โครงการและกิจกรรม</strong><small>{totalProjects} โครงการหลัก · {report.activities.length} กิจกรรม</small></span><ChevronRight size={18}/></button><button type="button" onClick={()=>selectView('savings')}><PiggyBank size={22}/><span><strong>เงินเหลือจ่ายจากโครงการ</strong><small>{moneyTH(report.totals.savings??0)} บาท · ดูที่มาของเงิน</small></span><ChevronRight size={18}/></button><Link href="/reserve"><Wallet size={22}/><span><strong>เงินโอนเปลี่ยนแปลง</strong><small>ดูการจัดสรรและยอดที่ยังไม่จัดสรร</small></span><ChevronRight size={18}/></Link></div></section><div className="ds-analysis-grid">
            <section className="ds-panel ds-progress"><div className="ds-panel-head"><div><span className="ds-overline">ความก้าวหน้าการใช้จ่ายงบประมาณ</span><h2>ความก้าวหน้าการเบิกจ่าย</h2></div><span className="ds-mini-tag">ข้อมูลสะสม</span></div>
              <strong>{percentTH(report.totals.disbursed,report.totals.budget)}%</strong>
              <div className="ds-track"><i style={{width:pct(report.totals.disbursed,report.totals.budget)+'%'}}/></div>
              <div className="ds-progress-caption"><span>ยอดผูกพัน (PO) <b>{moneyTH(report.totals.po)} บาท</b></span><span>เบิกจ่ายแล้ว <b>{moneyTH(report.totals.disbursed)} บาท</b></span><span>คงเหลือที่ใช้ได้ <b>{moneyTH(report.totals.available??(report.totals.remaining-report.totals.po-(report.totals.savings??0)))} บาท</b></span></div>
            </section>
            <section className="ds-panel ds-overview"><div className="ds-panel-head"><div><span className="ds-overline">สถานะโครงการ</span><h2>ภาพรวมรายโครงการ</h2></div></div>
              <div className="ds-overview-numbers"><div><strong>{totalProjects}</strong><span>โครงการหลัก</span></div><div><strong>{active}</strong><span>เริ่มเบิกจ่ายแล้ว</span></div><div><strong>{totalProjects-active}</strong><span>ยังไม่เบิกจ่าย (โครงการหลัก)</span></div></div>
              <p>มีโครงการเพิ่มเติม {extraProjects} โครงการ สามารถดูรายละเอียดได้ที่เมนูโครงการที่เพิ่มภายหลัง</p>
            </section>
          </div>
          </>}
          {view==='savings'&&<section className="ds-panel ds-savings-report">
            <div className="ds-savings-head"><div><h2>รายละเอียดเงินเหลือจ่ายที่ยืนยันแล้ว</h2><p>แสดงเฉพาะกิจกรรมที่มีการบันทึกเงินเหลือจ่าย ไม่ใช่เงินโอนเปลี่ยนแปลง</p></div><div className="ds-savings-total"><small>เงินเหลือจ่ายรวม</small><strong>{moneyTH(report.totals.savings??0)} บาท</strong><small>{savingsRows.length} กิจกรรม · {new Set(savingsRows.map(r=>r.project_code)).size} โครงการ</small></div></div>
            <label className="ds-search"><Search size={17}/><input aria-label="ค้นหาที่มาของเงินเหลือจ่าย" placeholder="ค้นหาโครงการ / กิจกรรม / หน่วยงาน" value={search} onChange={e=>setSearch(e.target.value)}/></label>
            <div className="ds-savings-list">{shownSavings.length===0?<p>{preview?'ข้อมูลอ้างอิงยังไม่มีรายละเอียดเงินเหลือจ่าย':search?'ไม่พบรายการที่ตรงกับคำค้นหา':'ยังไม่มีรายการเงินเหลือจ่ายในช่วงที่เลือก'}</p>:shownSavings.map((r,i)=><article className="ds-saving-row" key={r.code??i}>
              <span className="ds-saving-project">{r.project_code} · {report.projects.find(p=>p.code===r.project_code)?.name??'ไม่ระบุชื่อโครงการ'}</span><h3>{r.activity??r.name}</h3><small className="ds-saving-agency">หน่วยดำเนินการ: {r.agency||'ไม่ระบุ'}</small>
              <dl className="ds-saving-numbers">{[['งบประมาณ',r.budget],['เบิกจ่ายสะสม',r.disbursed],['ยอดผูกพัน (PO)',r.po],['คงเหลือก่อนหัก',r.remaining],['เงินเหลือจ่าย',r.savings??0],['คงเหลือที่ใช้ได้',r.available??(r.remaining-r.po-(r.savings??0))]].map(([label,value])=><div key={String(label)} className={label==='เงินเหลือจ่าย'?'ds-saving-amount':''}><dt>{label}</dt><dd>{moneyTH(Number(value))} บาท</dd></div>)}</dl>
            </article>)}</div><p className="ds-savings-footer">ข้อมูล ณ {thaiDate(report.as_of_date)} · เงินเหลือจ่ายเป็นส่วนหนึ่งของงบที่ยังไม่เบิกจ่าย ไม่ใช่งบประมาณเพิ่มเติม</p>
          </section>}
          {(view==='projects'||view==='activities'||view==='extras')&&<section className="ds-panel ds-details"><div className="ds-section-head"><div><span className="ds-overline">รายละเอียดผลการเบิกจ่าย</span><h2>{view==='projects'?'รายละเอียด 10 โครงการหลัก':view==='extras'?'โครงการเพิ่มเติมนอกบัญชีหลัก':'ผลการเบิกจ่ายรายกิจกรรมย่อย'}</h2><p>รายละเอียดงบประมาณและผลการดำเนินงาน · <Link href="/reserve">ดูเงินโอนเปลี่ยนแปลง</Link></p></div><div className="ds-controls"><label className="ds-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ค้นหาโครงการ / กิจกรรม / หน่วยงาน"/></label></div></div>
            {view==='projects'?<ProjectHierarchy report={report} search={search} mode="core"/>:view==='extras'?<ProjectHierarchy report={report} search={search} mode="extras"/>:<div className="ds-table-wrap"><table className="ds-table ds-activity-ledger"><thead><tr><th>ลำดับ</th><th>กิจกรรม / หน่วยดำเนินการ</th><th>งบประมาณ (บาท)</th><th>PO (บาท)</th><th>เบิกจ่ายแล้ว (บาท)</th><th>เงินเหลือจ่าย (บาท)</th><th>คงเหลือที่ใช้ได้ (บาท)</th><th>ร้อยละ</th></tr></thead><tbody>{filtered.map((p:DisbursementRow,i:number)=><tr key={p.code??p.activity??i}><td>{String(i+1).padStart(2,'0')}</td><td><b>{p.name??p.activity}</b><small>{p.agency??(p.project_code??p.code??'')}</small></td><td>{moneyTH(p.budget)}</td><td className="ds-po">{moneyTH(p.po)}</td><td className="ds-paid">{moneyTH(p.disbursed)}</td><td className={(p.savings??0)>0?"ds-saving-value has-saving":"ds-saving-value"}>{moneyTH(p.savings??0)}</td><td><b>{moneyTH(p.available??(p.remaining-p.po-(p.savings??0)))}</b></td><td><div className="ds-percent"><i style={{width:pct(p.disbursed,p.budget)+'%'}}/></div>{percentTH(p.disbursed,p.budget)}%</td></tr>)}</tbody></table></div>}
            {view==='activities'&&<p className="ds-ledger-note">งบประมาณ = เบิกจ่ายแล้ว + PO คงค้าง + เงินเหลือจ่ายที่ยืนยันแล้ว + คงเหลือที่ใช้ได้ (ยังไม่เบิกจ่ายและไม่ผูกพัน)</p>}
            <p className="ds-footnote">ข้อมูล ณ {thaiDate(report.as_of_date)}</p>
          </section>}
        </>}
        <nav className="v2-bottom-nav" aria-label="เมนูลัดมือถือ"><button className={view==='overview'?'v2-current':''} onClick={()=>selectView('overview')}><LayoutDashboard size={21}/><span>ภาพรวม</span></button><button className={['projects','activities','extras'].includes(view)?'v2-current':''} onClick={()=>selectView('projects')}><FolderTree size={21}/><span>โครงการ</span></button><button className={view==='savings'?'v2-current':''} onClick={()=>selectView('savings')}><PiggyBank size={21}/><span>เหลือจ่าย</span></button><button type="button" aria-expanded={menuOpen} aria-controls="public-budget-navigation" onClick={()=>setMenuOpen(true)}><Grid2X2 size={21}/><span>เพิ่มเติม</span></button></nav><footer className="ds-footer"><span>© จังหวัดหนองบัวลำภู · ระบบรายงานผลการเบิกจ่ายปีงบประมาณ พ.ศ. 2570</span><span>ข้อมูลจำแนกตามโครงการและกิจกรรม</span></footer>
      </div>
      </div>
    </div>
  </main>;
}
