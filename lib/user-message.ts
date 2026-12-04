// Keep actionable Thai validation messages; never expose infrastructure or database internals.
export function userMessage(value:unknown,fallback='ไม่สามารถทำรายการได้ กรุณาลองใหม่อีกครั้ง หากยังพบปัญหาโปรดติดต่อผู้ดูแลระบบ'):string{
 const message=typeof value==='string'?value:value instanceof Error?value.message:'';
 if(/invalid login credentials/i.test(message))return 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง';
 if(/email not confirmed/i.test(message))return 'กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ';
 if(/too many requests|rate limit/i.test(message))return 'ทำรายการบ่อยเกินไป กรุณาลองใหม่ภายหลัง';
 if(!message||message.length>400||! /^[\u0E00-\u0E7F]/.test(message.trim())||/[\r\n]|\b(?:SQL|JSON|Supabase|PostgREST|PGRST\w*|migration|constraint|relation|record|column|trigger|schema|token|JWT|API|fetch|stack|undefined|duplicate|TypeError|SyntaxError|monitor_\w+)\b/i.test(message))return fallback;
 return message;
}
