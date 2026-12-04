import test from 'node:test';
import assert from 'node:assert/strict';
import {buildAdminCsv,type Row} from '../lib/admin-csv';
import {reportRows,type MonitorActivity,type MonitorEntry} from '../lib/monitor';
const date='2026-12-04';
const a=(id:string,code:string,budget:number,baseline=0):MonitorActivity=>({id,project_code:code,project_name:'โครงการ '+code,name:'กิจกรรม '+id,agency:'หน่วยงาน',budget,baseline_disbursed:baseline,baseline_date:'2026-11-10',fiscal_year:2570,source_row:1});
const entry:MonitorEntry={id:'e',activity_id:'a',paid_on:date,amount:-200,reference:'',note:'',created_at:date};
const saving={activity_id:'a',amount:20000,confirmed_on:'2026-11-16',reference:'',note:''};
test('CSV exports preserve signed numeric amounts and confirmed savings',()=>{
 const r=reportRows([a('a','P03',150000,100000)],[entry],'daily',date,[],[saving]);
 const csv=buildAdminCsv(r,'activity');
 assert.ok(csv.startsWith('\uFEFF'));
 const row=csv.split('\r\n')[1];
 assert.ok(row.includes(',150000,0,99800,-200,50200,20000,30200,66.53,'));
 assert.ok(!row.includes("'"+'-200'));
 assert.equal(r.total.available,30200);
});
test('CSV project grouping and activity scope avoid reserve double counting',()=>{
 const r=reportRows([a('a','P03',150000,100000),a('b','P03',50000),a('c','T01',1000),a('d','RESERVE',672700)],[],'daily',date,[],[saving]);
 const core=buildAdminCsv(r,'core').split('\r\n');
 const extra=buildAdminCsv(r,'additional').split('\r\n');
 const all=buildAdminCsv(r,'activity').split('\r\n');
 assert.equal(core.length,2);assert.ok(core[1].includes(',200000,0,100000,0,100000,20000,80000,50,'));
 assert.equal(extra.length,2);assert.ok(extra[1].startsWith('"T01"'));
 assert.equal(all.length,4);assert.ok(!all.some(x=>x.startsWith('"RESERVE"')));
});
test('CSV text formulas are escaped without turning numeric reductions into text',()=>{
 const r:Row={project_code:'P01',project_name:'=1+1',name:'กิจกรรม "ทดสอบ"',agency:'หน่วยงาน',budget:100,po:0,cumulative:50,period:-10,remaining:50,available:50,saving:0};
 const csv=buildAdminCsv({asOf:date,rows:[r]},'activity');
 assert.ok(csv.includes('"\'=1+1"'));assert.ok(csv.includes('""ทดสอบ""'));assert.ok(csv.includes(',50,-10,50,'));
});
