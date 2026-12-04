import type { Metadata } from 'next';
import {STAGING_READ_ONLY} from '@/lib/staging-readonly';
import './globals.css';
import './disbursement.css';
import './project-hierarchy.css';
import './print-report.css';
import './budget-v2.css';
export const metadata:Metadata={title:'รายงานผลการเบิกจ่ายจังหวัดหนองบัวลำภู ปี 2570',description:'รายงานผลการเบิกจ่ายงบประมาณจังหวัดหนองบัวลำภู พร้อมรายละเอียดรายโครงการและกิจกรรมย่อย'};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="th"><body className="budget-v2" data-budget-mode={STAGING_READ_ONLY?'preview':'live'}>{children}</body></html>}
