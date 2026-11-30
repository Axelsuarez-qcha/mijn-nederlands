const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('claude-import.js','utf8');
const begin=source.indexOf('const normalize=');
const end=source.indexOf('const createId=',begin);
assert.ok(begin>=0&&end>begin);
const sandbox={String,JSON,Array,Set,Error,MAX_ISLANDS:10,T:(es)=>es,en:()=>false};
vm.runInNewContext(source.slice(begin,end)+'\n globalThis.validate=validate;globalThis.signature=signature;',sandbox);
const example={islands:[{title:'En el supermercado',description:'Compras',phrases:[
 {nl:'Mag ik pinnen?',translation:'¿Puedo pagar con tarjeta?'},
 {nl:'Waar ligt de melk?',translation:'¿Dónde está la leche?'}
]}]};
const parsed=sandbox.validate(JSON.stringify(example));
assert.equal(parsed.length,1);
assert.equal(parsed[0].name,'En el supermercado');
assert.equal(parsed[0].phrases.length,2);
assert.equal(parsed[0].phrases[0].nl,'Mag ik pinnen?');
assert.ok(sandbox.signature(parsed[0]).includes('mag ik pinnen'));
assert.throws(()=>sandbox.validate('not JSON'),/JSON/);
assert.throws(()=>sandbox.validate(JSON.stringify({title:'No',phrases:[]})),/entre 2 y 40/);
assert.throws(()=>sandbox.validate(JSON.stringify({title:'No',phrases:[{nl:'Hoi',translation:'Hola'},{nl:'Hoi',translation:'Hello'}]})),/repetida/);
assert.throws(()=>sandbox.validate(JSON.stringify({title:'X',phrases:[{nl:'Hoi',translation:'Hola'},{nl:'Dag',translation:'Chau'}]})),/título/);
assert.throws(()=>sandbox.validate(JSON.stringify({title:'Safe',phrases:[{nl:'Hoi',translation:''},{nl:'Dag',translation:'Chau'}]})),/traducción/);
const html=fs.readFileSync('index.html','utf8');
const audio=fs.readFileSync('audio-library.js','utf8');
const compiled=fs.readFileSync('compiled-islands.js','utf8');
assert.ok(html.includes('id="claudeImportWorkspace"'));
assert.ok(html.includes('claude-import.js?v=1'));
assert.ok(audio.includes('mijn_nederlands_imported_islands_v1'));
assert.ok(audio.includes('window.mijnIslandPhrases=data.map'));
assert.ok(compiled.includes('.filter(x=>/^i00[1-6]$/.test(x.id))'));
assert.ok(html.includes('mijn_nederlands_imported_islands_v1'));
console.log('Claude import validation and integration checks passed');
