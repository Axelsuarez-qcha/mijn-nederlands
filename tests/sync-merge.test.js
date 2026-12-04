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
 ['raw feedback and language preserved',()=>{const x=raw([],{mijn_nederlands_global_feedback_v1:'true',mijn_nederlands_ui_language_v1:'es'});assert.deepEqual(validate(encode(validate(x))),validate(x))}],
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

{
 const {CORE}=require('../sync-merge.js');
 const a=validate(raw([entry('a',7),entry('shared',30)], {mijn_nederlands_global_feedback_v1:'uno'}));
 const b=validate(raw([entry('b',14),entry('shared',30)], {mijn_nederlands_global_feedback_v1:'dos'}));
 const key=JSON.stringify(['mijn_nederlands_global_feedback_v1']);
 const result=merge(a,b,undefined,{[key]:'remote'});
 assert.equal(result.conflicts.length,0);
 assert.equal(result.data[CORE].entries.reduce((sum,e)=>sum+e.minutes,0),51);
 assert.equal(result.data.mijn_nederlands_global_feedback_v1,'dos');
 assert.equal(encode(validate(raw([], {mijn_nederlands_future_v1:'"literal"'}))).mijn_nederlands_future_v1,'"literal"');
 const missing={...a};
 delete missing.mijn_nederlands_global_feedback_v1;
 assert.equal(merge(a,missing,a).data.mijn_nederlands_global_feedback_v1,'uno');
 const previous={entries:[entry('a',7)],liveReschedules:{x:'y'}};
 const deleted={entries:[],liveReschedules:{}};
 assert.deepEqual(merge(deleted,previous,previous).data,deleted);
 const edited={...previous,entries:[entry('a',8)]};
 const conflict=merge(deleted,edited,previous);
 assert.deepEqual(conflict.conflicts[0].path,['entries','a']);
 assert.deepEqual(merge(deleted,edited,previous,{'["entries","a"]':'remote'}).data.entries,edited.entries);
 const l={[CORE]:{liveReschedules:{x:'z'}}},r={[CORE]:{liveReschedules:{y:'z',m:'n'}}};
 assert.equal(merge(l,r).conflicts.length,1);
 assert.deepEqual(merge(l,r,undefined,{[JSON.stringify([CORE,'liveReschedules','Destino z'])]:'local'}).data,{[CORE]:{liveReschedules:{x:'z',m:'n'}}});
 console.log('PASS conflict choices, confirmed deletions, raw storage and calendar collisions');
}

{
 const {history}=require('../sync-history.js');
 const version=(id,...parents)=>({id,appProperties:{mnSync:'3',digest:'a'.repeat(64),
  ...Object.fromEntries(parents.map((parent,i)=>['parent'+i,parent]))}});
 const graph=history([version('0'),version('a','0'),version('b','0'),version('c','a','b'),version('d','a','b')]);
 assert.deepEqual(graph.heads,['c','d']);
 assert.equal(graph.common('a','b'),'0');
 assert.equal(graph.common('c','d'),null);
 assert.throws(()=>history([version('c','d')]));
 assert.throws(()=>history([version('c','d'),version('d','c')]));
 assert.throws(()=>graph.ancestors('missing'));
 console.log('PASS incomplete, divergent and cyclic Drive version graphs');
}

{
 const fs=require('node:fs'),vm=require('node:vm');
 const store=new Map([['mijn_nederlands_v1','before']]);
 const localStorage={getItem:k=>store.get(k)??null,removeItem:k=>store.delete(k),
  setItem(k,v){if(v==='too-big')throw Error('QuotaExceeded');store.set(k,v)}};
 const source=fs.readFileSync(require.resolve('../sync-storage.js'),'utf8');
 const context={window:{},localStorage,console};
 vm.runInNewContext(source,context);
 const {apply}=context.window.MijnSyncStorage;
 assert.throws(()=>apply({mijn_nederlands_v1:'after',mijn_nederlands_unknown:'too-big'},{base:'2'}));
 assert.equal(store.get('mijn_nederlands_v1'),'before');
 assert.equal(store.size,1);
 store.set('mijn_nederlands_v1','partial');
 store.set('mn_sync_journal_v3',JSON.stringify({prior:{mijn_nederlands_v1:'before'},settings:null}));
 vm.runInNewContext(source,context);
 assert.equal(store.get('mijn_nederlands_v1'),'before');
 assert.equal(store.size,1);
 console.log('PASS browser quota rollback and interrupted-write recovery');
}
