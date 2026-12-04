'use strict';
const assert=require('node:assert/strict');
const {merge,decode,encode,validate}=require('../sync-merge.js');
const core=(entries=[],extra={})=>({settings:{lessonMins:30},islands:[{id:'i001',level:0}],entries,...extra});
const raw=(entries=[],extra={})=>({mijn_nederlands_v1:JSON.stringify(core(entries)),...extra});
const entry=(id,minutes)=>({id,minutes,date:'2026-12-04'});
const tests=[
 ['union of independent practice sessions',()=>{const r=merge(core([entry('a',7)]),core([entry('b',30)]));assert.equal(r.conflicts.length,0);assert.equal(r.data.entries.reduce((s,x)=>s+x.minutes,0),37)}],
 ['same entry does not duplicate',()=>assert.equal(merge(core([entry('a',7)]),core([entry('a',7)])).data.entries.length,1)],
 ['different edits surface conflict',()=>assert.equal(merge(core([entry('a',7)]),core([entry('a',9)])).conflicts.length,1)],
 ['empty history never erases other history',()=>assert.equal(merge(core([]),core([entry('a',7)])).data.entries.length,1)],
 ['calendar changes union',()=>{const r=merge(core([],{liveReschedules:{'2026-12-04':'2026-12-05'}}),core([],{liveReschedules:{'2026-12-06':'2026-12-07'}}));assert.equal(Object.keys(r.data.liveReschedules).length,2)}],
 ['conflicting calendar moves blocked',()=>assert.equal(merge(core([],{liveReschedules:{a:'b'}}),core([],{liveReschedules:{a:'c'}})).conflicts.length,1)],
 ['raw feedback and language preserved',()=>{const x=raw([],{mijn_nederlands_global_feedback_v1:'true',mijn_nederlands_ui_language_v1:'es'});assert.deepEqual(encode(validate(x)),x)}],
 ['unknown storage key retained',()=>assert.equal(encode(validate(raw([],{mijn_nederlands_future_v1:'{"a":1}'}))).mijn_nederlands_future_v1,'{"a":1}')],
 ['duplicate ID rejected',()=>assert.throws(()=>validate(raw([entry('a',7),entry('a',8)])))],
 ['invalid core rejected',()=>assert.throws(()=>validate({mijn_nederlands_v1:'{}'}))],
 ['dictionary disjoint additions retained',()=>assert.equal(Object.keys(merge({notes:{a:'one'}},{notes:{b:'two'}}).data.notes).length,2)],
 ['phrase IDs union',()=>assert.equal(merge({phrases:[{id:'p1',text:'one'}]},{phrases:[{id:'p2',text:'two'}]}).data.phrases.length,2)],
 ['key order is not a conflict',()=>assert.equal(merge({a:1,b:2},{b:2,a:1}).conflicts.length,0)],
 ['independent edits with real ancestor',()=>{const r=merge({x:2,y:1},{x:1,y:2},{x:1,y:1});assert.equal(r.conflicts.length,0);assert.equal(r.data.x+r.data.y,4)}],
 ['incompatible primitive arrays blocked',()=>assert.equal(merge({a:['x']},{a:['y']}).conflicts.length,1)],
 ['plain text feedback conflict blocked',()=>assert.equal(merge({feedback:'one'},{feedback:'two'}).conflicts.length,1)]
];
for(const [name,test] of tests){test();console.log('PASS '+name)}
console.log(tests.length+' tests passed');
