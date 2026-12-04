import {coreProject} from './reallocation';
export type Row={
  project_code:string;project_name:string;name:string;agency:string;
  budget:number;po:number;cumulative:number;period:number;remaining:number;available:number;saving:number;
};
export type Report={asOf:string;rows:Row[]};
export type Kind='core'|'additional'|'activity';

function cell(v:unknown){
 if(typeof v==='number'){
  if(!Number.isFinite(v))throw Error('พบจำนวนเงินที่ไม่ถูกต้องในรายงาน');
  return String(Math.round(v*100)/100);
 }
 const text=String(v??'');
 const protectedValue=/^\s*[=+@\-]|^[\t\r\n]/.test(text)?"'"+text:text;
 return '"'+protectedValue.replace(/"/g,'""')+'"';
}
export function buildAdminCsv(report:Report,kind:Kind){
   const grouped=new Map<string,{code:string;name:string;budget:number;po:number;paid:number;period:number;remaining:number;saving:number;available:number}>();
   for(const row of report.rows){
     const existing=grouped.get(row.project_code)??{code:row.project_code,name:row.project_name,budget:0,po:0,paid:0,period:0,remaining:0,saving:0,available:0};
     existing.budget+=Number(row.budget);existing.po+=Number(row.po);
     existing.paid+=Number(row.cumulative);existing.period+=Number(row.period);
     existing.remaining+=Number(row.remaining);existing.saving+=Number(row.saving);existing.available+=Number(row.available);grouped.set(row.project_code,existing);
   }
   const headers=['รหัสโครงการ','ชื่อโครงการ','กิจกรรม / หน่วยดำเนินการ','งบประมาณ (บาท)','PO คงค้าง (บาท)','เบิกจ่ายสะสม (บาท)','เบิกจ่ายในช่วงที่เลือก (บาท)','คงเหลือยังไม่เบิกจ่าย (บาท)','เงินเหลือจ่ายจากโครงการ (บาท)','คงเหลือที่ใช้ได้ (บาท)','อัตราเบิกจ่าย (%)','ข้อมูล ณ'];
   let rows:(string|number)[][];
   if(kind==='activity'){
      rows=report.rows.filter(r=>r.project_code!=='RESERVE').map(r=>[
       r.project_code,r.project_name,r.name+' / '+(r.agency||'ไม่ระบุ'),r.budget,r.po,r.cumulative,r.period,r.remaining,Number(r.saving),r.available,
       r.budget?Number((r.cumulative/r.budget*100).toFixed(2)):0,report.asOf
      ]);
   }else{
      rows=[...grouped.values()].filter(p=>p.code!=='RESERVE'&&(kind==='core'?coreProject(p.code):!coreProject(p.code)))
       .map(p=>[p.code,p.name,'',p.budget,p.po,p.paid,p.period,p.remaining,p.saving,p.available,p.budget?Number((p.paid/p.budget*100).toFixed(2)):0,report.asOf]);
   }
   return '\uFEFF'+[headers,...rows].map(row=>row.map(cell).join(',')).join('\r\n');

}
