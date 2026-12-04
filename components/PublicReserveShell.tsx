'use client';
import {useState,type ReactNode} from 'react';
import Link from 'next/link';
import {Grid2X2,X,PanelLeftClose,PanelLeftOpen,LayoutDashboard,FolderTree,ListTree,FolderPlus,Wallet,CircleUserRound,PiggyBank,BarChart3} from 'lucide-react';
export function PublicReserveShell({children}:{children:ReactNode}){
 const [menuOpen,setMenuOpen]=useState(false);
 const [menuCollapsed,setMenuCollapsed]=useState(false);
 const nav=[{href:'/?view=overview',label:'ภาพรวมงบประมาณ',Icon:LayoutDashboard},{href:'/?view=projects',label:'โครงการหลัก 10 โครงการ',Icon:FolderTree},{href:'/?view=activities',label:'กิจกรรมย่อย',Icon:ListTree},{href:'/?view=extras',label:'โครงการที่เพิ่มภายหลัง',Icon:FolderPlus}];
 return <main className="ds-wrap"><div className={'ds-screen ds-shell'+(menuCollapsed?' ds-shell-collapsed':'')}>
 {menuOpen&&<button type="button" className="ds-sidebar-backdrop" aria-label="ปิดเมนู" onClick={()=>setMenuOpen(false)}/>}
 <aside id="public-budget-navigation" className={'ds-sidebar'+(menuOpen?' ds-sidebar-open':'')} aria-label="เมนูรายงานงบประมาณ">
 <div className="ds-sidebar-head"><span className="ds-mark">นภ</span><div className="ds-sidebar-brand"><strong>รายงานงบประมาณ</strong><small>ปีงบประมาณ พ.ศ. 2570</small></div><button type="button" className="ds-sidebar-collapse" onClick={()=>setMenuCollapsed(v=>!v)} aria-label={menuCollapsed?'ขยายเมนูด้านซ้าย':'ย่อเมนูด้านซ้าย'} title={menuCollapsed?'ขยายเมนู':'ย่อเมนู'} aria-expanded={!menuCollapsed}>{menuCollapsed?<PanelLeftOpen size={19}/>:<PanelLeftClose size={19}/>}</button><button type="button" className="ds-sidebar-close" onClick={()=>setMenuOpen(false)} aria-label="ปิดเมนู"><X size={19}/></button></div>
 <div className="ds-sidebar-group">ภาพรวมและโครงการ</div>
 {nav.map(({href,label,Icon})=><Link key={href} href={href} className="ds-sidebar-link" title={label} onClick={()=>setMenuOpen(false)}><Icon size={19}/><span>{label}</span></Link>)}
 <div className="ds-sidebar-group">เงินเหลือจ่ายและเงินโอน</div>
 <Link href="/?view=savings" className="ds-sidebar-link" title="เงินเหลือจ่ายจากโครงการ" onClick={()=>setMenuOpen(false)}><PiggyBank size={19}/><span>เงินเหลือจ่ายจากโครงการ</span></Link>
 <Link href="/reserve" className="ds-sidebar-link active" title="เงินคงเหลือจากการโอนเปลี่ยนแปลง" aria-current="page" onClick={()=>setMenuOpen(false)}><Wallet size={19}/><span>เงินคงเหลือจากการโอนเปลี่ยนแปลง</span></Link>
 <div className="ds-sidebar-group">นำเสนอข้อมูล</div><Link href="/presentation" className="ds-sidebar-link" title="จอนำเสนอข้อมูล"><BarChart3 size={19}/><span>จอนำเสนอข้อมูล</span></Link><div className="ds-sidebar-group">สำหรับเจ้าหน้าที่</div>
 
 <Link href="/admin" className="ds-sidebar-link" title="ระบบสำหรับเจ้าหน้าที่" onClick={()=>setMenuOpen(false)}><CircleUserRound size={19}/><span>ระบบสำหรับเจ้าหน้าที่</span></Link>
 </aside>
 <div className="ds-shell-main"><header className="ds-top"><div className="ds-top-inner"><div className="ds-brand"><span className="ds-mark">นภ</span><div><strong className="ds-brand-desktop">รายงานผลการเบิกจ่ายงบประมาณ</strong><strong className="ds-brand-mobile">จังหวัดหนองบัวลำภู</strong><small className="ds-brand-desktop">จังหวัดหนองบัวลำภู · ปีงบประมาณ พ.ศ. 2570</small><small className="ds-brand-mobile">รายงานงบประมาณ พ.ศ. 2570</small></div></div><nav><Link href="/admin" aria-label="เข้าสู่ระบบเจ้าหน้าที่" title="เข้าสู่ระบบเจ้าหน้าที่"><CircleUserRound size={20}/> <span className="ds-brand-desktop">เข้าสู่ระบบเจ้าหน้าที่</span><span className="ds-brand-mobile">เจ้าหน้าที่</span></Link></nav></div></header><div className="ds-content"><div className="v2-stage-notice" role="status"><strong>ระบบทดลองใช้งาน</strong><span>ดูข้อมูลได้ แต่ยังไม่สามารถบันทึกหรือแก้ไขข้อมูล</span></div>{children}<nav className="v2-bottom-nav" aria-label="เมนูลัดมือถือ"><Link href="/?view=overview"><LayoutDashboard size={21}/><span>ภาพรวม</span></Link><Link href="/?view=projects"><FolderTree size={21}/><span>โครงการ</span></Link><Link href="/?view=savings"><PiggyBank size={21}/><span>เหลือจ่าย</span></Link><button type="button" aria-expanded={menuOpen} aria-controls="public-budget-navigation" onClick={()=>setMenuOpen(true)}><Grid2X2 size={21}/><span>เพิ่มเติม</span></button></nav></div></div>
 </div></main>;
}
