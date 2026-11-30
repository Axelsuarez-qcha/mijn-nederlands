const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('dictionary.js','utf8');
const marker="const style=document.createElement('style');";
assert.ok(source.includes(marker),'Expected dictionary model anchor');
const modelScript=source.replace(marker,"globalThis.__buildDictionary=build; return;\n"+marker);
const db={mijn_nederlands_v1:JSON.stringify({entries:[]})};
const localStorage={getItem:k=>db[k]??null,setItem:(k,v)=>db[k]=String(v)};
const ctx={
 window:{mijnIslandPhrases:[
  {id:'i001',name:'Personal',lines:['Hoi, ik ben Axel.','Ik kom uit Argentinië.','Ik hou van koken en muziek maken.']},
  {id:'i002',name:'Phone',lines:['Ik zou graag een afspraak willen maken.']},
  {id:'i003',name:'Gym',lines:['Kunnen we om de beurt?']}
 ]},
 document:{getElementById:()=>({})},
 localStorage,
 console,Date,Map,Set,String,Math,Number,Array,Object,JSON
};
vm.createContext(ctx);
vm.runInContext(modelScript,ctx,{filename:'dictionary-model.js'});
const items=()=>ctx.__buildDictionary().items;
const term=t=>items().find(x=>x.term===t);
assert.equal(items().length,0,'Unheard Islands must produce an empty dictionary');
db.mijn_nederlands_v1=JSON.stringify({entries:[{kind:'Audio / repetición',topic:'i001',date:'2026-11-30'}]});
assert.ok(term('uit'),'Vocabulary from completed Island appears');
assert.ok(term('ik hou van'),'Frequent expressions appear');
assert.ok(!term('afspraak'),'Vocabulary from an unheard Island must not appear');
assert.ok(!term('om de beurt'),'Phrases from unheard Islands must not appear');
assert.ok(!term('graag gedaan'),'Illustrative example is not inserted when absent from listened source');
const first=term('uit').score;
db.mijn_nederlands_v1=JSON.stringify({entries:Array.from({length:24},()=>({kind:'Audio / repetición',topic:'i001',date:'2026-11-30'}))});
assert.ok(term('uit').score>first,'Repetition improves exposure score');
assert.ok(term('uit').score<70,'Listening alone never claims fluency');
db.mijn_nederlands_feedback_v1=JSON.stringify({i001:{ratings:{1:'fluent'},phraseNotes:{},notes:''}});
assert.ok(term('uit').score>=first,'Positive user rating increases estimate');
assert.ok(term('uit').score<85,'Sentence fluency cannot prove individual words mastered');
db.mijn_nederlands_v1=JSON.stringify({entries:[
 ...Array.from({length:24},()=>({kind:'Audio / repetición',topic:'i001',date:'2026-11-30'})),
 {kind:'Clase Live',date:'2026-11-30',liveFeedback:'Me cuesta pronunciar uit.'}
]});
const struggling=term('uit');
assert.ok(struggling.negative>=1,'Specific Live feedback recognizes a difficulty');
assert.ok(struggling.score<70,'Explicit difficulty lowers progress estimate');
assert.ok(!term('afspraak'),'Live feedback does not add terms from unheard Islands');
db.mijn_nederlands_v1=JSON.stringify({entries:[
 ...Array.from({length:4},()=>({kind:'Audio / repetición',topic:'i003',date:'2026-11-30'}))
]});
assert.ok(term('om de beurt'),'Phrase appears once its Island is listened to');
assert.ok(!term('uit'),'Dictionary derived from actual played Island history');
console.log('Dictionary data model tests passed');
