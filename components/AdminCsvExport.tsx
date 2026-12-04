'use client';
import {FileSpreadsheet} from 'lucide-react';
import {buildAdminCsv,type Report,type Kind} from '@/lib/admin-csv';
import {useState} from 'react';

const categories:{kind:Kind;label:string;filename:string}[]=[
  {kind:'core',label:'ดาวน์โหลด 10 โครงการหลัก CSV',filename:'core-projects'},
  {kind:'additional',label:'ดาวน์โหลดโครงการเพิ่มเติม CSV',filename:'additional-projects'},
  {kind:'activity',label:'ดาวน์โหลดกิจกรรมย่อย CSV',filename:'activities'}
];
export function AdminCsvExport({report,enabled}:{report:Report;savings:{activity_id:string;amount:number}[];enabled:boolean}){
 const [error,setError]=useState('');
 function download(kind:Kind,filename:string){
  if(!enabled)return;
  setError('');
  try{
   const csv=buildAdminCsv(report,kind);
   const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
   const link=document.createElement('a');link.href=url;link.download='nongbualamphu-budget-2570-'+filename+'-'+report.asOf+'.csv';
   document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch{setError('ไม่สามารถดาวน์โหลดรายงานได้ กรุณาลองใหม่อีกครั้ง');}
 }
 return <section className="mon-box mon-csv-export mon-noprint" aria-label="ดาวน์โหลดไฟล์ข้อมูล CSV">
   <div className="mon-csv-heading"><FileSpreadsheet size={22} aria-hidden="true"/><div><h2>ดาวน์โหลดข้อมูลรายงาน</h2><p>เลือกประเภทรายงานที่ต้องการ · ข้อมูล ณ {report.asOf}</p></div></div>
   <div className="mon-csv-actions">{categories.map(item=>
    <button type="button" key={item.kind} disabled={!enabled} onClick={()=>download(item.kind,item.filename)}>
      <FileSpreadsheet size={17} aria-hidden="true"/>{item.label}
    </button>
   )}</div>
   {error&&<p role="alert" className="mon-error">{error}</p>}
   {!enabled&&<p className="mon-muted">ข้อมูลรายงานยังไม่พร้อมดาวน์โหลด กรุณาลองใหม่อีกครั้ง</p>}
 </section>;
}
