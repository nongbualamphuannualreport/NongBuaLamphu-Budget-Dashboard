import test from 'node:test';
import assert from 'node:assert/strict';
import {mayWriteBudget} from '../lib/staging-readonly';
import {userMessage} from '../lib/user-message';
test('budget writes only on production main, otherwise fail closed',()=>{
 assert.equal(mayWriteBudget('production','main'),true);
 for(const env of ['preview','development',undefined])assert.equal(mayWriteBudget(env,'main'),false);
 assert.equal(mayWriteBudget('production','staging/budget-v2-pink'),false);
 assert.equal(mayWriteBudget('production',undefined),false);
});
test('technical errors are replaced while Thai validation stays actionable',()=>{
 assert.equal(userMessage('record "new" has no field "id"','fallback'),'fallback');
 assert.equal(userMessage('อ่านข้อมูลไม่สำเร็จ: relation monitor_entries does not exist','fallback'),'fallback');
 assert.equal(userMessage('กรุณาระบุจำนวนเงินให้ถูกต้อง','fallback'),'กรุณาระบุจำนวนเงินให้ถูกต้อง');
 assert.equal(userMessage('Invalid login credentials','fallback'),'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
});
