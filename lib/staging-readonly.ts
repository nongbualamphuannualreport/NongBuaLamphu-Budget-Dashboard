// Fail closed: only a Vercel production deployment of main may write to the shared database.
export function mayWriteBudget(environment:string|undefined,branch:string|undefined):boolean {
 return environment==='production'&&branch==='main';
}
export const STAGING_READ_ONLY=!mayWriteBudget(process.env.VERCEL_ENV,process.env.VERCEL_GIT_COMMIT_REF);
export const STAGING_MESSAGE='ระบบทดลองใช้งาน ยังไม่สามารถบันทึกหรือแก้ไขข้อมูลได้';
