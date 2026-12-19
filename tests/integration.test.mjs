import test from 'node:test'
import assert from 'node:assert/strict'
import { formatNepal, nextScheduled, observationText } from '../src/integrationLogic.js'
test('scheduled and ringing calls in the future are sorted, excluding answered and elapsed',()=>{
 const now=Date.parse('2026-12-19T10:00:00Z')
 const rows=[
  {id:'elapsed',status:'scheduled',scheduled_at:'2026-12-19T09:59:00Z'},
  {id:'later',status:'scheduled',scheduled_at:'2026-12-19T10:10:00Z'},
  {id:'answered',status:'answered',scheduled_at:'2026-12-19T10:01:00Z'},
  {id:'next',status:'ringing',scheduled_at:'2026-12-19T10:02:00Z'}
 ]
 assert.equal(nextScheduled(rows,now).id,'next')
 assert.equal(rows[0].id,'elapsed')
 assert.equal(nextScheduled([],now),null)
})
test('timestamps are converted to Nepal time',()=>{
 assert.match(formatNepal('2026-12-19T10:00:00Z'),/15:45/)
 assert.equal(formatNepal('invalid'),'—')
})
test('notes use plain text, not HTML rendering',()=>{
 assert.equal(observationText('<b>patient report</b>'),'<b>patient report</b>')
 assert.equal(observationText({description:'Fictional observation',flag:false}),'Fictional observation')
})
