import 'server-only';
import {serverDb} from '@/lib/supabase';
import {activityMayReceiveTransaction,type ReallocationTransfer} from '@/lib/reallocation';
export async function transactionActivityError(db:ReturnType<typeof serverDb>,id:string,on:string):Promise<{message:string;status:number}|null>{
 const [a,t]=await Promise.all([db.from('monitor_activities').select('id,project_code,fiscal_year').eq('id',id).maybeSingle(),db.from('monitor_reallocation_transfers').select('activity_id,allocated_on,cancelled_on').eq('activity_id',id).limit(1000)]);
 if(a.error||t.error){console.error('Transaction activity validation failed',a.error?.code,t.error?.code);return {message:'ไม่สามารถตรวจสอบสิทธิ์การใช้งบประมาณของกิจกรรมได้ กรุณาลองใหม่',status:500};}
 if(!a.data||a.data.fiscal_year!==2570)return {message:'ไม่พบกิจกรรมในปีงบประมาณนี้',status:404};
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const d=Object.fromEntries(parts.map(p=>[p.type,p.value]));const today=d.year+'-'+d.month+'-'+d.day;
 if(!activityMayReceiveTransaction(a.data,(t.data??[]) as Pick<ReallocationTransfer,'activity_id'|'allocated_on'|'cancelled_on'>[],on,today))return {message:'กิจกรรมนี้ยังไม่ได้รับจัดสรรเงิน หรือถูกยกเลิกการจัดสรรแล้ว จึงไม่สามารถบันทึกรายการได้',status:422};
 return null;
}
